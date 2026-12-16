import { distanceMeters } from '#lib/components/ImmersiveMap/overlays.js';

export const METERS_PER_MILE = 1609.344;

const PRICE_BANDS = [
	{ label: 'Under $250k', max: 250000 },
	{ label: '$250k to $400k', max: 400000 },
	{ label: '$400k to $600k', max: 600000 },
	{ label: '$600k and up', max: Infinity }
];

const money = (n) => (n >= 1000000 ? `$${(n / 1000000).toFixed(2)}M` : `$${Math.round(n / 1000)}k`);

function median(values) {
	if (!values.length) return null;
	const sorted = [...values].sort((a, b) => a - b);
	const mid = sorted.length >> 1;
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function listingsInTarget(listings, center, radiusMiles) {
	const radius = radiusMiles * METERS_PER_MILE;
	return listings.filter(
		(l) => typeof l.lat === 'number' && distanceMeters(center, { lat: l.lat, lon: l.lon }) <= radius
	);
}

export function targetStats(inside) {
	if (!inside.length) return { stats: [], rows: [] };
	const prices = inside.map((l) => l.price).filter(Boolean);
	const perFoot = inside.filter((l) => l.price && l.squareFeet).map((l) => l.price / l.squareFeet);
	const days = inside.map((l) => l.daysListed).filter((d) => typeof d === 'number');
	const rents = inside.map((l) => l.rent).filter(Boolean);
	const cut = inside.filter((l) => l.priceCut).length;
	const dash = '–';
	const stats = [
		{ label: 'Homes for sale', value: inside.length.toLocaleString() },
		{ label: 'Median price', value: prices.length ? money(median(prices)) : dash },
		{ label: 'Median per sq ft', value: perFoot.length ? `$${Math.round(median(perFoot))}` : dash },
		{
			label: 'Median rent estimate',
			value: rents.length ? `$${Math.round(median(rents)).toLocaleString()}` : dash
		},
		{ label: 'Median days listed', value: days.length ? `${Math.round(median(days))}` : dash },
		{ label: 'Price cuts', value: `${Math.round((cut / inside.length) * 100)}%` }
	];
	const counts = PRICE_BANDS.map((band, i) => {
		const min = i ? PRICE_BANDS[i - 1].max : 0;
		return prices.filter((p) => p >= min && p < band.max).length;
	});
	const top = Math.max(1, ...counts);
	const rows = PRICE_BANDS.map((band, i) => ({
		label: band.label,
		value: String(counts[i]),
		percent: (counts[i] / top) * 100
	}));
	return { stats, rows };
}

const people = (n) => Math.round(n).toLocaleString();
const dollars = (n) => (n == null ? '–' : `$${Math.round(n).toLocaleString()}`);
const percent = (n) => (n == null ? '–' : `${Math.round(n)}%`);

export function areaStatRows(area) {
	if (!area) return null;
	return {
		stats: [
			{ label: 'People', value: people(area.people) },
			{ label: 'People per acre', value: String(area.people_per_acre) },
			{ label: 'Median rent', value: dollars(area.median_rent) },
			{ label: 'Median home value', value: dollars(area.median_home_value) },
			{ label: 'Renters', value: percent(area.renter_percent) },
			{ label: 'Median income', value: dollars(area.median_income) }
		],
		rows: (area.ages ?? []).map((age) => ({
			label: age.label,
			value: people(age.people),
			percent: age.percent
		})),
		source: `${area.source}. Tract averages${area.approximate ? ', nearest tract' : ''}.`
	};
}
