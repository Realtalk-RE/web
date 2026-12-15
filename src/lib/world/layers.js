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

const signed = (value) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(1)}%`;
const dollars = (value) => `$${Math.round(value).toLocaleString('en-US')}`;

export const MARKET_METRICS = [
	{
		id: 'rent_growth_1y',
		label: 'Rent growth',
		unit: 'over 1 year',
		low: -2,
		high: 8,
		ramp: 'growth',
		lowText: '−2%',
		highText: '+8%',
		format: signed
	},
	{
		id: 'median_price',
		label: 'Median price',
		unit: 'per home',
		low: 150000,
		high: 600000,
		ramp: 'teal-red',
		lowText: '$150k',
		highText: '$600k',
		format: dollars
	},
	{
		id: 'median_rent',
		label: 'Median rent',
		unit: 'per month',
		low: 1000,
		high: 2800,
		ramp: 'teal-red',
		lowText: '$1,000',
		highText: '$2,800',
		format: (value) => `${dollars(value)}/mo`
	},
	{
		id: 'crime_per_1000',
		label: 'Crime',
		unit: 'per 1,000 residents',
		low: 10,
		high: 60,
		ramp: 'haze-red',
		lowText: '10',
		highText: '60',
		format: (value) => String(value)
	},
	{
		id: 'property_tax_rate',
		label: 'Property tax',
		unit: 'rate',
		low: 0.4,
		high: 2.5,
		ramp: 'heat',
		lowText: '0.4%',
		highText: '2.5%',
		format: (value) => `${value}%`
	}
];

export function metricPosition(metric, value) {
	if (!metric || typeof value !== 'number' || !Number.isFinite(value)) return null;
	return Math.max(0, Math.min(1, (value - metric.low) / (metric.high - metric.low)));
}

export function metricColor(metric, value) {
	const position = metricPosition(metric, value);
	return position === null ? null : rampColor(INFO_RAMPS[metric.ramp], position);
}

export function metricText(metric, value) {
	return metricPosition(metric, value) === null ? null : metric.format(value);
}
