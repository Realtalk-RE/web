import { getToken } from 'svelte-clerk';

export class AdError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

export const TOPICS = [
	{ id: 'news', label: 'News' },
	{ id: 'listings', label: 'Listings' },
	{ id: 'forums', label: 'Forums' }
];

export const SPONSORED_POSITION = 3;

export async function request(method, path, body) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	let res;
	try {
		res = await fetch(path, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new AdError('Can’t reach RealTalk right now. Check your connection.', 0);
	}
	if (res.status === 204) return {};
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new AdError(data?.error ?? 'Something went wrong.', res.status);
	return data;
}

export const dollars = (cents) =>
	new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
		minimumFractionDigits: cents % 100 === 0 ? 0 : 2
	}).format(cents / 100);

export const toAd = (ad) => ({
	id: ad.id,
	headline: ad.headline,
	body: ad.body,
	cta: ad.cta,
	url: ad.url,
	topic: ad.topic,
	status: ad.status,
	views: ad.views,
	clicks: ad.clicks,
	spent: dollars(ad.spent_cents)
});

export async function fetchSponsoredAd(topic) {
	const data = await request('GET', `/api/v1/ads?topic=${encodeURIComponent(topic)}`);
	return data.ad ?? null;
}

export async function getDashboard() {
	const data = await request('GET', '/api/v1/me/ads');
	return {
		ads: (data.ads ?? []).map(toAd),
		balanceCents: data.balance_cents,
		topUpAmounts: data.top_up_amounts ?? [],
		pricePerView: data.price_cents_per_view
	};
}

export async function createAd(fields) {
	return toAd(await request('POST', '/api/v1/me/ads', fields));
}

export async function setAdStatus(id, status) {
	await request('PUT', `/api/v1/me/ads/${id}/status`, { status });
}

export async function startTopUp(amountCents) {
	const data = await request('POST', '/api/v1/me/ads/top-ups', { amount_cents: amountCents });
	return data.url;
}

export async function listPendingAds() {
	const data = await request('GET', '/api/v1/review/ads');
	return (data.ads ?? []).map(toAd);
}

export async function reviewAd(id, decision) {
	await request('PATCH', `/api/v1/review/ads/${id}`, { decision });
}
