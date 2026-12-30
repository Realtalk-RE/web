import { getToken } from 'svelte-clerk';
import { cached } from '#lib/cache.js';

const SEARCH_MAP_AREA_METERS = 9000;
const M_PER_DEG_LAT = 110540;
const M_PER_DEG_LON_EQ = 111320;

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const clampPct = (v) => Math.max(0, Math.min(100, v));

function toAreaPercent(center, lat, lon) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((center.latitude * Math.PI) / 180);
	const xMeters = (lon - center.longitude) * mPerDegLon + SEARCH_MAP_AREA_METERS / 2;
	const yMeters = (center.latitude - lat) * M_PER_DEG_LAT + SEARCH_MAP_AREA_METERS / 2;
	return {
		x: clampPct((xMeters / SEARCH_MAP_AREA_METERS) * 100),
		y: clampPct((yMeters / SEARCH_MAP_AREA_METERS) * 100)
	};
}

function specsOf(l) {
	const place = l.city || '';
	if (l.property_type === 'Multi-Family') {
		return [l.units ? `${l.units} units` : 'Multi-family', place].filter(Boolean).join(' · ');
	}
	if (l.property_type === 'Land') return ['Land', place].filter(Boolean).join(' · ');
	const rooms = [l.bedrooms ? `${l.bedrooms} bd` : '', l.bathrooms ? `${l.bathrooms} ba` : ''];
	return [...rooms, place].filter(Boolean).join(' · ');
}

const NEW_LISTING_DAYS = 7;
const SQUARE_FEET_PER_ACRE = 43560;
const TYPE_LABELS = { 'Single Family': 'House', 'Multi-Family': 'Multifamily' };

export const homeHref = (id) => `/homes/${encodeURIComponent(id)}`;

function factsOf(l) {
	const size = l.square_feet ? `${l.square_feet.toLocaleString('en-US')} sq ft` : '';
	if (l.property_type === 'Land') return ['Land', lotLabel(l.lot_square_feet)];
	if (l.property_type === 'Multi-Family') {
		return [l.units ? `${l.units} units` : 'Multifamily', size];
	}
	return [l.bedrooms ? `${l.bedrooms} bd` : '', l.bathrooms ? `${l.bathrooms} ba` : '', size];
}

function lotLabel(squareFeet) {
	if (!squareFeet) return '';
	const acres = squareFeet / SQUARE_FEET_PER_ACRE;
	if (acres < 0.01) return `${squareFeet.toLocaleString('en-US')} sq ft lot`;
	return `${acres.toLocaleString('en-US', { maximumFractionDigits: 2 })} acre lot`;
}

function badgeOf(l, cut) {
	if (cut) return 'Price cut';
	return typeof l.days_listed === 'number' && l.days_listed <= NEW_LISTING_DAYS
		? 'Just listed'
		: '';
}

export function homeFigures(l) {
	return [
		{ label: l.bedrooms === 1 ? 'bed' : 'beds', value: l.bedrooms },
		{ label: l.bathrooms === 1 ? 'bath' : 'baths', value: l.bathrooms },
		{ label: 'sq ft', value: l.squareFeet?.toLocaleString('en-US') }
	].filter((figure) => figure.value);
}

export function homeFacts(l) {
	const type = TYPE_LABELS[l.propertyType] ?? l.propertyType;
	return [
		{ id: 'type', icon: 'home', label: type },
		{ id: 'units', icon: 'layers', label: l.units > 1 ? `${l.units} units` : '' },
		{ id: 'lot', icon: 'tree', label: lotLabel(l.lotSquareFeet) },
		{
			id: 'per-foot',
			icon: 'tag',
			label: l.squareFeet ? `${money(l.price / l.squareFeet)} a sq ft` : ''
		},
		{ id: 'rent', icon: 'key', label: l.rent ? `Rents for ${money(l.rent)}` : '' }
	].filter((fact) => fact.label);
}

function statsOf(l) {
	const stats = [];
	if (l.rent_estimate) stats.push({ label: 'Est. rent', value: money(l.rent_estimate) });
	else if (l.original_price) stats.push({ label: 'Price cut', value: '↘' });
	if (l.square_feet) stats.push({ label: 'Sq ft', value: l.square_feet.toLocaleString('en-US') });
	else if (l.units) stats.push({ label: 'Units', value: String(l.units) });
	stats.push({ label: 'Days listed', value: String(l.days_listed ?? 0) });
	return stats.slice(0, 3);
}

export function toListing(l, center) {
	const at = center ? toAreaPercent(center, l.latitude, l.longitude) : { x: 50, y: 50 };
	const cut = l.original_price > l.price;
	return {
		id: l.id,
		href: homeHref(l.id),
		market: l.market ?? '',
		source: l.source,
		x: at.x,
		y: at.y,
		lat: l.latitude,
		lon: l.longitude,
		price: l.price,
		rent: l.rent_estimate || undefined,
		originalPrice: cut ? l.original_price : undefined,
		priceCut: cut,
		badge: badgeOf(l, cut),
		specs: specsOf(l),
		facts: factsOf(l).filter(Boolean).join(' · '),
		place: l.city || '',
		city: l.city || '',
		state: l.state || '',
		bedrooms: l.bedrooms || undefined,
		bathrooms: l.bathrooms || undefined,
		lotSquareFeet: l.lot_square_feet || undefined,
		propertyType: l.property_type ?? '',
		units: l.units ?? 0,
		title: l.title,
		address: l.address,
		image: l.image_url || '',
		photos: l.photo_urls?.length ? l.photo_urls : l.image_url ? [l.image_url] : [],
		imageAlt: l.image_url ? `Photo of ${l.title}` : '',
		stats: statsOf(l),
		postedByName: l.posted_by?.name ?? '',
		postedByMeta: l.posted_by?.meta ?? '',
		postedByAvatarSrc: l.posted_by?.avatar_url ?? '',
		postedByVerified: l.posted_by?.verified ?? false,
		verifiedCaption: `Listed on ${l.listing_site || 'the listing site'}`,
		cutLabel: cut ? 'Price cut' : '',
		listingUrl: l.listing_url,
		listingSite: l.listing_site,
		squareFeet: l.square_feet || undefined,
		daysListed: typeof l.days_listed === 'number' ? l.days_listed : undefined
	};
}

export class ListingError extends Error {}

async function authHeaders(json) {
	const headers = json ? { 'Content-Type': 'application/json' } : {};
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	return headers;
}

async function readJSON(res, fallback) {
	const body = await res.json().catch(() => ({}));
	if (!res.ok) throw new ListingError(body?.error ? sentence(body.error) : fallback);
	return body;
}

const sentence = (text) =>
	text.charAt(0).toUpperCase() + text.slice(1) + (/[.!?]$/.test(text) ? '' : '.');

export function toPropertyDraft(p) {
	return {
		market: p.market,
		title: p.title,
		address: p.address,
		city: p.city,
		state: p.state,
		zipCode: p.zip_code,
		latitude: p.latitude,
		longitude: p.longitude,
		price: p.price,
		bedrooms: p.bedrooms,
		bathrooms: p.bathrooms,
		squareFeet: p.square_feet,
		propertyType: p.property_type,
		units: p.units,
		rentEstimate: p.rent_estimate,
		listingUrl: p.listing_url,
		listingSite: p.listing_site,
		imageUrl: p.image_url ?? ''
	};
}

export async function lookupProperty(query) {
	const res = await fetch(`/api/v1/listings/lookup?q=${encodeURIComponent(query)}`, {
		headers: await authHeaders(false)
	});
	const body = await readJSON(res, 'We couldn’t look that up. Try again.');
	return toPropertyDraft(body.property);
}

export async function uploadListingPhoto(file) {
	const headers = await authHeaders(false);
	headers['Content-Type'] = file.type;
	let res;
	try {
		res = await fetch('/api/v1/listings/photos', { method: 'POST', headers, body: file });
	} catch {
		throw new ListingError('Can’t reach RealTalk right now. Check your connection.');
	}
	const body = await readJSON(res, 'We couldn’t upload that photo.');
	return body.url;
}

export async function createListing(draft) {
	const res = await fetch('/api/v1/listings', {
		method: 'POST',
		headers: await authHeaders(true),
		body: JSON.stringify({
			market: draft.market,
			title: draft.title,
			address: draft.address,
			city: draft.city,
			state: draft.state,
			zip_code: draft.zipCode ?? '',
			latitude: draft.latitude,
			longitude: draft.longitude,
			price: draft.price,
			original_price: 0,
			bedrooms: draft.bedrooms ?? 0,
			bathrooms: draft.bathrooms ?? 0,
			square_feet: draft.squareFeet ?? 0,
			property_type: draft.propertyType,
			units: draft.units ?? 0,
			rent_estimate: draft.rentEstimate ?? 0,
			listing_url: draft.listingUrl ?? '',
			image_url: draft.photoUrls?.[0] ?? draft.imageUrl ?? '',
			photo_urls: draft.photoUrls ?? (draft.imageUrl ? [draft.imageUrl] : [])
		})
	});
	const body = await readJSON(res, 'We couldn’t add that property.');
	return toListing(body.listing);
}

export async function listListings(market = 'PHX', bbox = '') {
	try {
		const query = bbox ? `&bbox=${encodeURIComponent(bbox)}` : '';
		const body = await cached(`listings:list:${market}:${bbox}`, async () => {
			const res = await fetch(`/api/v1/listings?market=${encodeURIComponent(market)}${query}`);
			if (!res.ok) throw new Error('Could not load listings.');
			return res.json();
		});
		return (body?.listings ?? []).map((l) => toListing(l, body.center));
	} catch {
		return [];
	}
}

export async function getListing(id, center) {
	try {
		const res = await fetch(`/api/v1/listings/${encodeURIComponent(id)}`);
		if (!res.ok) return null;
		const body = await res.json();
		return body?.listing ? toListing(body.listing, center) : null;
	} catch {
		return null;
	}
}

const LOOKS = {
	'rent-growth': { look: 'buildings', rampName: 'blue', icon: 'growth' },
	flood: { look: 'buildings', rampName: 'blue', icon: 'waves' },
	crime: { look: 'buildings', rampName: 'blue', icon: 'shield-warning' },
	schools: { look: 'buildings', rampName: 'blue', icon: 'graduation-cap' },
	price: { look: 'buildings', rampName: 'blue', icon: 'currency-dollar' }
};
const BLUE_RAMP = ['#EEF3FB', '#2F7FE0'];
const RAMPS = {
	'rent-growth': BLUE_RAMP,
	flood: BLUE_RAMP,
	crime: BLUE_RAMP,
	schools: BLUE_RAMP,
	price: BLUE_RAMP
};

function layerLabel(kind, value) {
	if (kind === 'score') return `${Math.round(value)}% proficient`;
	if (kind === 'rate') return `${Math.round(value).toLocaleString('en-US')} per 100k`;
	if (kind === 'risk') return value <= 0 ? 'Minimal' : 'High';
	if (kind === 'percent') return `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value)}%`;
	if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2).replace(/0$/, '')}M`;
	return `$${Math.round(value / 1000)}k`;
}

const monthLabel = (ym) =>
	ym
		? new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-US', {
				month: 'short',
				year: 'numeric'
			})
		: '';

export function toInfoView(layer) {
	return {
		id: layer.id,
		label: layer.label,
		low: layerLabel(layer.kind, layer.low),
		high: layerLabel(layer.kind, layer.high),
		ramp: RAMPS[layer.id] ?? RAMPS.price,
		...(LOOKS[layer.id] ?? {}),
		source: [layer.source, monthLabel(layer.as_of)].filter(Boolean).join(' · '),
		sourceUrl: layer.source_url || undefined,
		values: layer.values
	};
}

export async function listInfoViews(market = 'PHX') {
	try {
		const res = await fetch(`/api/v1/markets/${encodeURIComponent(market)}/layers`);
		if (!res.ok) return [];
		const body = await res.json();
		return (body?.layers ?? []).map(toInfoView);
	} catch {
		return [];
	}
}

export async function loadViewportInfoViews({ lat, lon, spanMeters }, signal) {
	const query = new URLSearchParams({
		lat: lat.toFixed(4),
		lon: lon.toFixed(4),
		span: String(Math.round(spanMeters))
	});
	try {
		const res = await fetch(`/api/v1/map/layers?${query}`, { signal });
		if (!res.ok) return [];
		const body = await res.json();
		const center = { lat: body.center.latitude, lon: body.center.longitude };
		return (body?.layers ?? []).map((layer) => ({
			...toInfoView(layer),
			center,
			spanMeters: body.span_meters
		}));
	} catch (error) {
		if (error?.name === 'AbortError') throw error;
		return [];
	}
}

export async function loadAreaStats({ lat, lon, radiusMeters }, signal) {
	const query = new URLSearchParams({
		lat: lat.toFixed(5),
		lon: lon.toFixed(5),
		radius: String(Math.round(radiusMeters))
	});
	try {
		const res = await fetch(`/api/v1/map/area?${query}`, { signal });
		if (!res.ok) return null;
		return await res.json();
	} catch (error) {
		if (error?.name === 'AbortError') throw error;
		return null;
	}
}

export async function searchCities(text, signal) {
	const query = new URLSearchParams({ q: text });
	try {
		const res = await fetch(`/api/v1/map/places?${query}`, { signal });
		if (!res.ok) return [];
		const body = await res.json();
		return body?.places ?? [];
	} catch (error) {
		if (error?.name === 'AbortError') throw error;
		return [];
	}
}
