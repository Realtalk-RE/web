import { INFO_RAMPS } from '#lib/components/ImmersiveMap/infoRamps.js';

export const WORLD_LAYERS = [
	{ id: 'types', label: 'Property types', icon: 'home' },
	{ id: 'biomes', label: 'Terrain', icon: 'map' },
	{ id: 'heat', label: 'Deal heat', icon: 'trend-up' },
	{ id: 'portfolio', label: 'Saved', icon: 'pin' }
];

export const DEFAULT_WORLD_LAYERS = { types: true, biomes: true, heat: false, portfolio: true };

export const YIELD_LOW = 0.04;
export const YIELD_HIGH = 0.1;

export function propertyKind(propertyType) {
	const type = String(propertyType ?? '').toLowerCase();
	if (type.includes('multi')) return 'multifamily';
	if (type.includes('condo') || type.includes('apartment')) return 'condo';
	if (type.includes('town')) return 'townhouse';
	if (type.includes('land') || type.includes('lot')) return 'land';
	if (type.includes('commercial') || type.includes('retail') || type.includes('office')) {
		return 'commercial';
	}
	return 'house';
}

export function grossYield(listing) {
	if (!listing.rent || !listing.price) return null;
	return (listing.rent * 12) / listing.price;
}

export function heatPosition(listing) {
	const yearly = grossYield(listing);
	if (yearly === null) return null;
	return Math.max(0, Math.min(1, (yearly - YIELD_LOW) / (YIELD_HIGH - YIELD_LOW)));
}

function hexToRgb(hex) {
	const value = parseInt(hex.slice(1), 16);
	return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rampColor(stops, position) {
	const scaled = Math.max(0, Math.min(1, position)) * (stops.length - 1);
	const low = Math.floor(scaled);
	const high = Math.min(stops.length - 1, low + 1);
	const mix = scaled - low;
	const a = hexToRgb(stops[low]);
	const b = hexToRgb(stops[high]);
	const channel = (i) => Math.round(a[i] + (b[i] - a[i]) * mix);
	return `#${[0, 1, 2].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`;
}

export function heatColor(listing) {
	const position = heatPosition(listing);
	return position === null ? null : rampColor(INFO_RAMPS.growth, position);
}
