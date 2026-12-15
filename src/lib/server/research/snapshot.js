import { env } from '$env/dynamic/private';

import { trendsNow } from './live.js';

const MAX_CITIES = 5;
const NEAR_MILES = 75;
const IP_CACHE_SIZE = 5000;
const IP_CACHE_MS = 24 * 60 * 60 * 1000;
const LOOKUP_TIMEOUT_MS = 3000;

const FIGURES = [
	{ id: 'price', value: 'typical_value', change: 'price_growth_1y' },
	{ id: 'rent', value: 'asking_rent', change: 'rent_growth_1y' },
	{ id: 'dom', value: 'days_on_market', change: null },
	{ id: 'inventory', value: 'listings_for_sale', change: 'listings_change_1y' },
	{ id: 'supply', value: 'new_listings', change: null },
	{ id: 'sales', value: 'pending_listings', change: null }
];

const FIGURE_SOURCES = {
	price: 'Zillow Home Value Index',
	rent: 'Zillow Observed Rent Index',
	dom: 'Realtor.com Economic Research',
	inventory: 'Realtor.com Economic Research',
	supply: 'Realtor.com Economic Research',
	sales: 'Realtor.com Economic Research'
};

function milesBetween(a, b) {
	const rad = (d) => (d * Math.PI) / 180;
	const dLat = rad(b.lat - a.lat);
	const dLon = rad(b.lon - a.lon);
	const h =
		Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
	return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

const hasNumbers = (m) => m.metrics?.typical_value !== undefined;

export function nearestMarket(markets, point) {
	if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon)) return null;
	const ranked = markets
		.filter(hasNumbers)
		.map((m) => ({ m, miles: milesBetween(point, m) }))
		.sort((a, b) => a.miles - b.miles);
	const metro = ranked.find((r) => r.m.kind === 'metro' && r.miles <= NEAR_MILES);
	const pick = metro ?? ranked[0];
	return pick ? { market: pick.m, miles: Math.round(pick.miles) } : null;
}

export function clientIp(request) {
	const real = request.headers.get('x-real-ip')?.trim();
	if (real) return real;
	const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
	return forwarded || '';
}

const isPrivate = (ip) =>
	!ip || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|::1$|fc|fd|fe80)/i.test(ip);

const ipCache = new Map();

export async function placeFromIp(ip) {
	const account = env.MAXMIND_ACCOUNT_ID;
	const key = env.MAXMIND_LICENSE_KEY;
	if (!account || !key || isPrivate(ip)) return null;
	const hit = ipCache.get(ip);
	if (hit && Date.now() - hit.at < IP_CACHE_MS) return hit.place;
	let place = null;
	try {
		const res = await fetch(`https://geolite.info/geoip/v2.1/city/${encodeURIComponent(ip)}`, {
			headers: { authorization: `Basic ${btoa(`${account}:${key}`)}`, accept: 'application/json' },
			signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS)
		});
		if (res.ok) {
			const body = await res.json();
			const lat = body?.location?.latitude;
			const lon = body?.location?.longitude;
			if (body?.country?.iso_code === 'US' && Number.isFinite(lat) && Number.isFinite(lon))
				place = {
					city: body?.city?.names?.en ?? '',
					region: body?.subdivisions?.[0]?.iso_code ?? '',
					lat,
					lon
				};
		}
	} catch {
		place = null;
	}
	if (ipCache.size >= IP_CACHE_SIZE) ipCache.delete(ipCache.keys().next().value);
	ipCache.set(ip, { at: Date.now(), place });
	return place;
}

const coarse = (degrees) => Math.round(degrees * 10) / 10;

const brief = (m) => ({ id: m.id, name: m.name, state: m.state });

export async function nearMe(markets, request, url) {
	const lat = Number(url.searchParams.get('lat'));
	const lon = Number(url.searchParams.get('lon'));
	const fromBrowser = url.searchParams.has('lat') && Number.isFinite(lat) && Number.isFinite(lon);
	const place = fromBrowser ? { lat, lon } : await placeFromIp(clientIp(request));
	const near = nearestMarket(markets, place);
	return {
		via: near ? (fromBrowser ? 'browser' : 'ip') : null,
		place:
			place && !fromBrowser
				? {
						city: place.city,
						region: place.region,
						lat: coarse(place.lat),
						lon: coarse(place.lon)
					}
				: null,
		market: near ? { ...brief(near.market), miles: near.miles } : null
	};
}

function monthsFrom(start, count) {
	const [y, m] = start.split('-').map(Number);
	return Array.from({ length: count }, (_, i) => {
		const d = new Date(Date.UTC(y, m - 1 + i, 1));
		return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
	});
}

function lineFor(trends, id, figure) {
	const line = trends?.markets?.[id]?.[figure];
	if (!line?.values?.length) return null;
	return { months: monthsFrom(line.start, line.values.length), values: line.values };
}

function yearChange(values) {
	const now = values.at(-1);
	const before = values.at(-13);
	if (values.length < 13 || !before) return null;
	return Math.round(((now - before) / before) * 1000) / 10;
}

function figuresFor(trends, market, asOf) {
	return FIGURES.map((f) => {
		const line = lineFor(trends, market.id, f.id);
		const value = line?.values.at(-1) ?? market.metrics?.[f.value];
		const change = line ? yearChange(line.values) : f.change ? market.metrics?.[f.change] : null;
		const source = trends?.sources?.[f.id];
		return {
			id: f.id,
			value: value ?? null,
			change_1y: change ?? null,
			line,
			source: { name: source?.name ?? FIGURE_SOURCES[f.id], url: source?.url ?? '' },
			as_of:
				(line ? line.months.at(-1) : null) ??
				(f.id === 'price' || f.id === 'rent' ? asOf.zillow : asOf.realtor) ??
				null
		};
	}).filter((f) => f.value !== null);
}

export function snapshot(byId, sources, url, markets) {
	const trends = trendsNow(markets);
	const ids = (url.searchParams.get('ids') ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean)
		.slice(0, MAX_CITIES);
	const monthIn = (name) =>
		sources.find((s) => s.name.startsWith(name))?.name.match(/\d{4}-\d{2}/)?.[0];
	const asOf = {
		zillow: trends?.as_of?.zillow ?? monthIn('Zillow') ?? null,
		realtor: trends?.as_of?.realtor ?? monthIn('Realtor.com') ?? null
	};
	return {
		lines: Boolean(trends),
		markets: ids
			.map((id) => byId.get(id))
			.filter(Boolean)
			.map((m) => ({ ...brief(m), figures: figuresFor(trends, m, asOf) }))
	};
}
