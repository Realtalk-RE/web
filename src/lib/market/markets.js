// The five markets the product covers (the same codes as the design's city tags). Codes and
// names live here so menus render at once; everything else is from apps/server:
//  - GET /api/v1/markets: each market's plain-English read, median price (Zillow ZHVI),
//    median rent and 1-year rent growth (Zillow ZORI), and any figure with its source;
//  - GET /api/v1/listings?market=: homes for sale (#lib/listings/data.js).
import { cached } from '#lib/cache.js';
import { listListings } from '#lib/listings/data.js';
import { metros } from '#lib/market/metros.js';
import { withLandmark } from '#lib/market/landmarks.js';

export const markets = [
	{
		code: 'PHX',
		photo: {
			id: '1729041534038-fdc1f9cf3d3a',
			credit: 'Nils Huenerfuerst',
			creditUrl: 'https://unsplash.com/@nhuenerfuerst',
			sourceUrl: 'https://unsplash.com/photos/a-view-of-a-city-with-tall-buildings-RcDEbNQsjHU'
		},
		mentions: [
			'Phoenix',
			'Valley of the Sun',
			'Scottsdale',
			'Tempe',
			'Mesa',
			'Chandler',
			'Arizona'
		],
		icon: '/design/markets/PHX-icon.svg',
		name: 'Phoenix',
		place: 'Phoenix, AZ',
		timeZone: 'America/Phoenix',
		center: { lat: 33.4484, lon: -112.074 }
	},
	{
		code: 'AUS',
		photo: {
			id: '1611005813863-6c1bc3d3908b',
			credit: 'Max Miner',
			creditUrl: 'https://unsplash.com/@mxmnr',
			sourceUrl: 'https://unsplash.com/photos/3qZG-r4jOTw'
		},
		mentions: ['Austin', 'Travis County', 'Texas Hill Country'],
		icon: '/design/markets/AUS-icon.svg',
		name: 'Austin',
		place: 'Austin, TX',
		timeZone: 'America/Chicago',
		center: { lat: 30.2672, lon: -97.7431 }
	},
	{
		code: 'DFW',
		photo: {
			id: '1631660975301-b2b65e80c98a',
			credit: 'Max Fray',
			creditUrl: 'https://unsplash.com/@thmxfy',
			sourceUrl:
				'https://unsplash.com/photos/a-city-skyline-is-reflected-in-the-still-water-of-a-pond-XrvijafWAH8'
		},
		mentions: ['Dallas', 'Fort Worth', 'DFW', 'Plano', 'Frisco'],
		icon: '/design/markets/DFW-icon.svg',
		name: 'Dallas–Fort Worth',
		place: 'Dallas–Fort Worth, TX',
		timeZone: 'America/Chicago',
		center: { lat: 32.7767, lon: -96.797 }
	},
	{
		code: 'IND',
		photo: {
			id: '1745097752885-217f4c9f0cf4',
			credit: 'Troy Allen',
			creditUrl: 'https://unsplash.com/@tisfortroy',
			sourceUrl:
				'https://unsplash.com/photos/indianapolis-skyline-at-dusk-with-a-waterway-SSkx6BhKumo'
		},
		mentions: ['Indianapolis', 'Indiana', 'Indy'],
		icon: '/design/markets/IND-icon.svg',
		name: 'Indianapolis',
		place: 'Indianapolis, IN',
		timeZone: 'America/Indiana/Indianapolis',
		center: { lat: 39.7684, lon: -86.1581 }
	},
	{
		code: 'LAS',
		photo: {
			id: '1723585126886-f31a77294a43',
			credit: 'Meg von Haartman',
			creditUrl: 'https://unsplash.com/@traveleroohlala',
			sourceUrl: 'https://unsplash.com/photos/a-night-view-of-the-las-vegas-strip-K2LItTZ5x08'
		},
		mentions: ['Las Vegas', 'Henderson', 'Clark County', 'Nevada'],
		icon: '/design/markets/LAS-icon.svg',
		name: 'Las Vegas',
		place: 'Las Vegas, NV',
		timeZone: 'America/Los_Angeles',
		center: { lat: 36.1699, lon: -115.1398 }
	}
];

export function photoSrc(market, width = 1600) {
	if (market.photo.url) return market.photo.url;
	return `https://images.unsplash.com/photo-${market.photo.id}?auto=format&fit=crop&q=70&w=${width}`;
}

export const allMarkets = [...markets, ...metros].map(withLandmark);

export function marketFor(code) {
	return allMarkets.find((m) => m.code === code?.toUpperCase()) ?? null;
}

/** Every market's profile from /api/v1/markets, keyed by code ({} when it can't load). */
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

/** One market's profile, or null. */
export async function getProfile(code) {
	return (await listProfiles())[code?.toUpperCase()] ?? null;
}

// Side-by-side numbers for the Compare screen (canvas artboard 07 "Compare · overlay").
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

/**
 * MapComparison rows for two profiles: bars scale to the larger of the two. A row only shows
 * when both markets have that number — nothing is filled in.
 */
export function compareMarkets(a, b) {
	if (!a || !b) return [];
	return compareRows
		.filter((row) => typeof a[row.key] === 'number' && typeof b[row.key] === 'number')
		.map((row) => {
			const va = a[row.key];
			const vb = b[row.key];
			// Rent growth can be negative; shift both above zero before scaling the bars.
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

/** The sources behind a comparison, for its source line (rule 03). */
export function compareSource(a, b) {
	const names = new Set([...(a?.sources ?? []), ...(b?.sources ?? [])].map((s) => s.name));
	return [...names].join(', ');
}

export async function homesIn(code) {
	const listings = await listListings(code);
	return listings.slice(0, 6).map(toHomeCard);
}

/** @param {any} l */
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
