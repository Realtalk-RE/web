import { listListings } from '#lib/listings/data.js';
import { listPolls } from '#lib/polls/data.js';

const DAY_MS = 86_400_000;
const POPULAR_COUNT = 6;
const FRESH_DAYS = 5;

export const FILTERS = [
	{ id: 'all', label: 'Everything', icon: 'grid' },
	{ id: 'homes', label: 'Homes for sale', icon: 'home' },
	{ id: 'price-cuts', label: 'Price cuts', icon: 'trend-down' },
	{ id: 'multi-family', label: 'Multi-family', icon: 'house-split' },
	{ id: 'polls', label: 'Deal polls', icon: 'poll' }
];

const priceLabel = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

export function dayKey(date, timeZone) {
	return new Intl.DateTimeFormat('en-CA', { timeZone }).format(date);
}

export function localTimeLabel(timeZone, now = new Date()) {
	return new Intl.DateTimeFormat('en-US', {
		timeZone,
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	}).format(now);
}

const isMultiFamily = (listing) => listing.units > 1 || listing.propertyType === 'Multi-Family';

function listingEvent(listing, now) {
	const days = listing.daysListed ?? 0;
	const kinds = ['homes'];
	if (listing.priceCut) kinds.push('price-cuts');
	if (isMultiFamily(listing)) kinds.push('multi-family');
	return {
		id: `listing:${listing.id}`,
		kinds,
		at: new Date(now.getTime() - days * DAY_MS),
		time: `${priceLabel(listing.price)}${listing.priceCut ? ' · price cut' : ''}`,
		title: listing.title || listing.address,
		host: listing.listingSite ? `Listed on ${listing.listingSite}` : 'Listed by a member',
		hostIcon: 'house-split',
		place: listing.specs,
		image: listing.image,
		imageAlt: listing.imageAlt,
		status: listing.priceCut ? 'Price cut' : '',
		people: [],
		href: listing.listingUrl || '',
		pin: Number.isFinite(listing.lat)
			? { id: listing.id, lat: listing.lat, lon: listing.lon, label: priceLabel(listing.price), cut: listing.priceCut }
			: null,
		weight: (listing.priceCut ? 2 : 0) + Math.max(0, FRESH_DAYS - days)
	};
}

function pollEvent(poll) {
	const at = new Date(poll.createdAt);
	const votes = Object.values(poll.counts ?? {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
	return {
		id: `poll:${poll.id}`,
		kinds: ['polls'],
		at,
		time: at.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
		title: poll.prompt,
		host: poll.handle ? `Asked by ${poll.handle}` : 'Deal poll',
		hostIcon: 'poll',
		place: [poll.property.price, poll.property.specs].filter(Boolean).join(' · '),
		image: poll.property.image,
		imageAlt: poll.property.imageAlt,
		status: poll.closed ? 'Closed' : `${votes} ${votes === 1 ? 'vote' : 'votes'}`,
		people: poll.reasons.map((r) => ({ src: r.avatarSrc, alt: r.who })),
		href: '/polls',
		pin: null,
		weight: votes
	};
}

export async function marketActivity(market, now = new Date()) {
	const [listings, polls] = await Promise.all([
		listListings(market.code),
		listPolls({ market: market.code })
	]);
	return [...listings.map((l) => listingEvent(l, now)), ...polls.map(pollEvent)].sort(
		(a, b) => b.at - a.at
	);
}

export function applyFilter(events, filter, query = '') {
	const needle = query.trim().toLowerCase();
	return events.filter(
		(e) =>
			(filter === 'all' || e.kinds.includes(filter)) &&
			(!needle || `${e.title} ${e.host} ${e.place}`.toLowerCase().includes(needle))
	);
}

export function filterCounts(events) {
	return Object.fromEntries(
		FILTERS.map((f) => [
			f.id,
			f.id === 'all' ? events.length : events.filter((e) => e.kinds.includes(f.id)).length
		])
	);
}

export function popularEvents(events) {
	return [...events].sort((a, b) => b.weight - a.weight || b.at - a.at).slice(0, POPULAR_COUNT);
}

export function groupByDay(events, timeZone, now = new Date()) {
	const today = dayKey(now, timeZone);
	const yesterday = dayKey(new Date(now.getTime() - DAY_MS), timeZone);
	const weekday = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long' });
	const date = new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' });
	const groups = [];
	for (const event of events) {
		const key = dayKey(event.at, timeZone);
		if (groups.at(-1)?.key !== key) {
			groups.push({
				key,
				label: key === today ? 'Today' : key === yesterday ? 'Yesterday' : date.format(event.at),
				sub: weekday.format(event.at),
				events: []
			});
		}
		groups.at(-1).events.push(event);
	}
	return groups;
}
