import { placeFor } from '#lib/places/places.js';

const ENDPOINT = 'https://photon.komoot.io/api/';
const STORAGE_KEY = 'rt:home-spots';
const SPREAD_DEGREES = 0.006;

const memory = new Map();

function storage() {
	try {
		return globalThis.localStorage ?? null;
	} catch {
		return null;
	}
}

function readStore() {
	try {
		return JSON.parse(storage()?.getItem(STORAGE_KEY) ?? '{}');
	} catch {
		return {};
	}
}

function writeStore(key, spot) {
	try {
		storage()?.setItem(STORAGE_KEY, JSON.stringify({ ...readStore(), [key]: spot }));
	} catch {
		return;
	}
}

export function spotKey(home) {
	return [home.address, home.city, home.market]
		.map((part) =>
			String(part ?? '')
				.trim()
				.toLowerCase()
		)
		.join('|');
}

export function lookupQuery(home) {
	const market = placeFor(home.market);
	return [home.address, home.city || market?.city, market?.state]
		.map((part) => String(part ?? '').trim())
		.filter(Boolean)
		.join(', ');
}

function hashOf(text) {
	let hash = 2166136261;
	for (let i = 0; i < text.length; i++) {
		hash ^= text.charCodeAt(i);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export function scatterSpot(center, id) {
	const hash = hashOf(String(id));
	const angle = ((hash % 360) * Math.PI) / 180;
	const reach = (((hash >>> 9) % 100) / 100) * SPREAD_DEGREES;
	return {
		lat: center.lat + Math.sin(angle) * reach,
		lon: center.lon + (Math.cos(angle) * reach) / Math.cos((center.lat * Math.PI) / 180)
	};
}

export function marketSpot(home) {
	const center = placeFor(home.market)?.center;
	return center ? scatterSpot(center, home.id) : null;
}

async function searchSpot(home, signal) {
	const center = placeFor(home.market)?.center;
	const params = new URLSearchParams({ q: lookupQuery(home), limit: '1' });
	if (center) {
		params.set('lat', String(center.lat));
		params.set('lon', String(center.lon));
	}
	const res = await fetch(`${ENDPOINT}?${params}`, { signal });
	if (!res.ok) return null;
	const body = await res.json();
	const [lon, lat] = body?.features?.[0]?.geometry?.coordinates ?? [];
	return Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null;
}

export async function locateHome(home, signal) {
	const key = spotKey(home);
	const known = memory.get(key) ?? readStore()[key];
	if (known) {
		memory.set(key, known);
		return known;
	}
	if (!lookupQuery(home)) return marketSpot(home);
	try {
		const found = await searchSpot(home, signal);
		if (found) {
			const spot = String(home.address ?? '').trim() ? found : scatterSpot(found, home.id);
			memory.set(key, spot);
			writeStore(key, spot);
			return spot;
		}
	} catch (error) {
		if (error?.name === 'AbortError') throw error;
	}
	return marketSpot(home);
}

export async function locateHomes(homes, signal) {
	const spots = await Promise.all(homes.map((home) => locateHome(home, signal)));
	return new Map(homes.map((home, index) => [home.id, spots[index]]));
}
