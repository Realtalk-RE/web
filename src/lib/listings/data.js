// Homes for sale from apps/server's GET /api/v1/listings: member-posted listings merged with
// RentCast's active listings, each linking to where the home is actually listed (Zillow,
// Redfin, ...). Mapped here onto the shape SearchMap / ListingDetail / the forum composer use.
import { getToken } from 'svelte-clerk';
import { cached } from '#lib/cache.js';

// SearchMap lays x/y pins (0-100) across an area this many meters wide around the market's
// center — the same constant it uses, so a pin's x/y lands on its real coordinate.
const AREA_METERS = 9000;
const M_PER_DEG_LAT = 110540;
const M_PER_DEG_LON_EQ = 111320;

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const clampPct = (v) => Math.max(0, Math.min(100, v));

/** { lat, lon } → x/y percent across the area around `center` (inverse of placeInArea). */
function toAreaPercent(center, lat, lon) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((center.latitude * Math.PI) / 180);
	const xMeters = (lon - center.longitude) * mPerDegLon + AREA_METERS / 2;
	const yMeters = (center.latitude - lat) * M_PER_DEG_LAT + AREA_METERS / 2;
	return { x: clampPct((xMeters / AREA_METERS) * 100), y: clampPct((yMeters / AREA_METERS) * 100) };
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
		source: l.source,
		x: at.x,
		y: at.y,
		lat: l.latitude,
		lon: l.longitude,
		price: l.price,
		rent: l.rent_estimate || undefined,
		originalPrice: cut ? l.original_price : undefined,
		priceCut: cut,
		specs: specsOf(l),
		propertyType: l.property_type ?? '',
		units: l.units ?? 0,
		title: l.title,
		address: l.address,
		image: l.image_url || '',
		imageAlt: l.image_url ? `Photo of ${l.title}` : '',
		stats: statsOf(l),
		postedByName: l.posted_by?.name ?? '',
		postedByMeta: l.posted_by?.meta ?? '',
		postedByAvatarSrc: l.posted_by?.avatar_url ?? '',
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
		listingSite: p.listing_site
	};
}

export async function lookupProperty(query) {
	const res = await fetch(`/api/v1/listings/lookup?q=${encodeURIComponent(query)}`, {
		headers: await authHeaders(false)
	});
	const body = await readJSON(res, 'We couldn’t look that up. Try again.');
	return toPropertyDraft(body.property);
}

export const LISTING_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function uploadListingPhoto(file) {
	if (!LISTING_PHOTO_TYPES.includes(file.type)) {
		throw new ListingError('Pick a JPEG, PNG or WebP photo.');
	}
	const res = await fetch('/api/v1/uploads', {
		method: 'POST',
		headers: await authHeaders(true),
		body: JSON.stringify({ content_type: file.type, size_bytes: file.size })
	});
	const upload = await readJSON(res, 'Photos can’t be uploaded right now.');
	const put = await fetch(upload.url, {
		method: upload.method,
		headers: { 'Content-Type': file.type },
		body: file
	});
	if (!put.ok) throw new ListingError('That photo didn’t upload. Try again.');
	return upload.key;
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
			image_key: draft.imageKey ?? ''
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

/**
 * One home with its rent estimate filled in. The list leaves a third-party home's rent blank
 * until someone opens it, to spare the data provider's quota. Null when it can't load.
 */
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

// Info views for the map — neighborhood metrics as a rows × cols grid (0..1) laid over the
// same 9 km search area as the pins, from GET /api/v1/markets/{code}/layers: rent growth and
// median price by zip (Zillow), blended across the grid. Each view carries its source and
// month (rule 03). Crime comes from FBI agency reports, so it is agency-level, not per block.

// How each layer is painted, picked here by layer id. Zillow's zip data is certain, so it
// colors the 3D buildings and roads (look: 'buildings'); the ramp is named, never a color —
// the colors live in the design system's ImmersiveMap/infoRamps.js. `ramp` (token pair) stays
// for callers that only know two-color ramps.
const LOOKS = {
	'rent-growth': { look: 'buildings', rampName: 'growth' },
	flood: { look: 'buildings', rampName: 'flood' },
	crime: { look: 'buildings', rampName: 'heat' },
	schools: { look: 'buildings', rampName: 'growth' },
	price: { look: 'buildings', rampName: 'teal-red' }
};
const RAMPS = {
	'rent-growth': ['var(--rt-wash)', 'var(--rt-up)'],
	flood: ['var(--rt-wash)', 'var(--rt-blue)'],
	crime: ['var(--rt-up)', 'var(--rt-error)'],
	schools: ['var(--rt-error)', 'var(--rt-up)'],
	price: ['var(--rt-map-ramp-start)', 'var(--rt-map-ramp-end)']
};

/** "+3.1%" / "−1.9%" for a percent layer; "$356k" / "$1.29M" for a dollar layer. */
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

/** One /layers item → a SearchMap info view. */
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

/** A market's info views (default Phoenix), or [] when they can't load or aren't in yet. */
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

// Sample info views, for the design boards only (/design): what each view looks like with
// data, labelled as sample on screen. Never shown on the real map.
const INFO_GRID = 9;

/** A smooth sample field: a few soft hot spots, deterministic so it never flickers. */
function sampleField(spots) {
	const rows = [];
	for (let r = 0; r < INFO_GRID; r++) {
		const row = [];
		for (let c = 0; c < INFO_GRID; c++) {
			let v = 0.08;
			for (const [sr, sc, strength, spread] of spots) {
				const d2 = (r - sr) ** 2 + (c - sc) ** 2;
				v += strength * Math.exp(-d2 / (2 * spread * spread));
			}
			row.push(Math.min(1, Math.round(v * 100) / 100));
		}
		rows.push(row);
	}
	return rows;
}

const sampleViews = [
	{
		id: 'crime',
		label: 'Crime',
		low: '4',
		high: '61 per 1k',
		ramp: ['var(--rt-wash)', 'var(--rt-error)'],
		// Uncertain data: a soft haze on the ground, with police stations as dots.
		look: 'haze',
		rampName: 'haze-red',
		stations: 'police',
		source: 'Sample data · Nov 12, 2026',
		values: sampleField([
			[3, 2, 0.85, 1.6],
			[6, 6, 0.55, 1.3],
			[1, 7, 0.3, 1.1]
		])
	},
	{
		id: 'rent-growth',
		label: 'Rent growth',
		low: '-1.2%',
		high: '+6.8%',
		ramp: ['var(--rt-wash)', 'var(--rt-up)'],
		look: 'buildings',
		rampName: 'heat',
		source: 'Sample data · Nov 12, 2026',
		values: sampleField([
			[2, 5, 0.8, 1.8],
			[7, 2, 0.6, 1.5]
		])
	},
	{
		id: 'price',
		label: 'Median price',
		low: '$240k',
		high: '$720k',
		ramp: ['var(--rt-map-ramp-start)', 'var(--rt-map-ramp-end)'],
		look: 'buildings',
		rampName: 'teal-red',
		source: 'Sample data · Nov 12, 2026',
		values: sampleField([
			[1, 4, 0.9, 2.2],
			[5, 7, 0.5, 1.4],
			[7, 1, 0.25, 1.2]
		])
	}
];

export function sampleInfoViews() {
	return Promise.resolve(sampleViews);
}
