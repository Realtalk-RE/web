// "Would you buy this?" deal polls (canvas artboard 11) from apps/server's
// /api/v1/deal-polls. Reads are public; a signed-in request also returns the viewer's own
// vote. Votes and reasons are saved with the Clerk session token, and the server checks who
// is voting from that token alone. Each poll is mapped onto DealPoll's props.
import { getToken } from 'svelte-clerk';
import { relativeTime } from '#lib/forums/api.js';

/** A request failed; `status` is the HTTP status (0 for a network error). */
export class PollError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

async function request(method, path, body) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	let res;
	try {
		res = await fetch(`/api/v1/deal-polls${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new PollError('Can’t reach RealTalk right now. Check your connection.', 0);
	}
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new PollError(data?.error ?? 'Something went wrong.', res.status);
	return data;
}

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

/** One /api/v1/deal-polls poll → DealPoll's props (plus id, closed, myReason). */
export function toPoll(p) {
	return {
		id: p.id,
		listingId: p.property?.listing_id ?? '',
		avatarSrc: p.avatar_url,
		handle: p.handle,
		verified: p.verified,
		time: relativeTime(p.created_at),
		createdAt: p.created_at,
		cityLabel: p.market,
		prompt: p.prompt,
		property: {
			image: p.property.image,
			imageAlt: p.property.image_alt,
			price: money(p.property.price),
			was: p.property.original_price ? money(p.property.original_price) : undefined,
			specs: p.property.specs,
			href: `/markets/${p.market}`
		},
		counts: p.counts,
		pick: p.pick ?? '',
		myReason: p.my_reason ?? '',
		daysLeft: p.days_left,
		closed: p.closed,
		reasons: (p.reasons ?? []).map((r) => ({
			avatarSrc: r.avatar_url,
			who: r.mine ? 'You' : r.handle,
			answer: r.answer,
			text: r.text
		}))
	};
}

/** Every market's polls, newest first, or [] when they can't load. */
export async function listPolls({ market = '' } = {}) {
	try {
		const query = market ? `?market=${encodeURIComponent(market)}` : '';
		const body = await request('GET', query);
		return (body?.polls ?? []).map(toPoll);
	} catch {
		return [];
	}
}

/** Vote (or change a vote); '' takes it back. Resolves to the updated poll. */
export async function vote(id, answer) {
	const body = answer
		? await request('PUT', `/${encodeURIComponent(id)}/vote`, { answer })
		: await request('DELETE', `/${encodeURIComponent(id)}/vote`);
	return toPoll(body.poll);
}

const LISTING_POLL_PROMPT = 'Would you buy this?';
const LISTING_POLL_DAYS = 7;

async function openPollForListing(market, listingId) {
	const body = await request('GET', `?market=${encodeURIComponent(market)}`);
	return (body?.polls ?? []).map(toPoll).find((p) => p.listingId === listingId && !p.closed);
}

async function createListingPoll(market, listing) {
	const body = await request('POST', '', {
		market,
		prompt: LISTING_POLL_PROMPT,
		days: LISTING_POLL_DAYS,
		property: {
			listing_id: listing.id,
			image: listing.image ?? '',
			image_alt: listing.imageAlt ?? '',
			price: listing.price,
			original_price: listing.originalPrice ?? 0,
			specs: listing.specs ?? ''
		}
	});
	return toPoll(body.poll);
}

export async function voteOnListing({ market, listing, answer }) {
	const poll =
		(await openPollForListing(market, listing.id)) ?? (await createListingPoll(market, listing));
	return vote(poll.id, answer);
}

export async function saveReason(id, text) {
	const body = await request('PUT', `/${encodeURIComponent(id)}/reason`, { text });
	return toPoll(body.poll);
}
