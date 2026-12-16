import { cached } from '#lib/cache.js';
import { listListings } from '#lib/listings/data.js';
import { metros } from '#lib/market/metros.js';
import { coveredPlaces } from '#lib/places/places.js';
import { withLandmark } from '#lib/market/landmarks.js';

export const markets = coveredPlaces;

export function photoSrc(market, width = 1600) {
	if (market.photo.url) return market.photo.url;
	return `https://images.unsplash.com/photo-${market.photo.id}?auto=format&fit=crop&q=70&w=${width}`;
}

export const allMarkets = [...markets, ...metros].map(withLandmark);

export function marketFor(code) {
	return allMarkets.find((m) => m.code === code?.toUpperCase()) ?? null;
}

export async function listProfiles() {
	try {
		const body = await cached('markets:profiles', async () => {
			const res = await fetch('/api/v1/markets');
			if (!res.ok) throw new Error('Could not load markets.');
			return res.json();
		});
		return Object.fromEntries((body?.markets ?? []).map((m) => [m.code, m]));
	} catch {
		return {};
	}
}

export async function getProfile(code) {
	return (await listProfiles())[code?.toUpperCase()] ?? null;
}

const money = (v) => `$${v.toLocaleString('en-US')}`;
const compareRows = [
	{ key: 'median_price', label: 'Median price', fmt: money },
	{ key: 'median_rent', label: 'Median rent', fmt: (v) => `${money(v)}/mo` },
	{
		key: 'rent_growth_1y',
		label: 'Rent growth, 1 year',
		fmt: (v) => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(1)}%`,
		floor: true
	},
	{ key: 'crime_per_1000', label: 'Crime per 1,000 residents', fmt: (v) => String(v) },
	{ key: 'property_tax_rate', label: 'Property tax rate', fmt: (v) => `${v}%` }
];

export function compareMarkets(a, b) {
	if (!a || !b) return [];
	return compareRows
		.filter((row) => typeof a[row.key] === 'number' && typeof b[row.key] === 'number')
		.map((row) => {
			const va = a[row.key];
			const vb = b[row.key];
			const shift = row.floor ? Math.max(0, -Math.min(va, vb)) + 1 : 0;
			const max = Math.max(va + shift, vb + shift) || 1;
			return {
				label: row.label,
				thisValue: row.fmt(va),
				otherValue: row.fmt(vb),
				thisPercent: Math.round(((va + shift) / max) * 100),
				otherPercent: Math.round(((vb + shift) / max) * 100)
			};
		});
}

export function compareSource(a, b) {
	const names = new Set([...(a?.sources ?? []), ...(b?.sources ?? [])].map((s) => s.name));
	return [...names].join(', ');
}

export async function homesIn(code) {
	const listings = await listListings(code);
	return listings.slice(0, 6).map(toHomeCard);
}

export function toHomeCard(l) {
	const daysListed = l.stats.find((s) => s.label === 'Days listed')?.value;
	return {
		id: l.id,
		location:
			Number.isFinite(l.lat) && Number.isFinite(l.lon) ? { lat: l.lat, lon: l.lon } : undefined,
		image: l.image ?? '',
		imageAlt: l.imageAlt || l.title,
		price: l.price,
		originalPrice: l.originalPrice,
		specs: [l.specs, l.address].filter(Boolean).join(' · '),
		rent: l.rent,
		caption: l.listingSite ? `Listed on ${l.listingSite}` : '',
		sourcesHref: l.listingUrl || '#',
		date: daysListed ? `${daysListed} ${Number(daysListed) === 1 ? 'day' : 'days'} listed` : ''
	};
}
