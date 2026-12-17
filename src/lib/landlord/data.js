import { getToken } from 'svelte-clerk';
import { coveredPlaces } from '#lib/places/places.js';

export const markets = coveredPlaces.map((place) => ({ id: place.code, label: place.short }));

async function get(path, { auth = false } = {}) {
	const headers = {};
	if (auth) {
		const token = await getToken().catch(() => null);
		if (token) headers.Authorization = `Bearer ${token}`;
	}
	const res = await fetch(`/api/v1${path}`, { headers });
	if (!res.ok) throw new Error(`Request failed: ${res.status}`);
	return res.json();
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function lateLabel(late, months) {
	if (!months) return '—';
	if (!late) return `0 in ${months}`;
	return `1 in ${Math.max(1, Math.round(months / late))}`;
}

function tenure(months) {
	return months < 24
		? plural(months, 'month', 'months')
		: plural(Math.round(months / 12), 'year', 'years');
}

const reviewDate = (iso) =>
	iso
		? `reviewed ${new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
		: '';

const STAT_LABELS = ['out of 5', 'months paid late', 'owners reviewed'];
const RATING_LABELS = [
	'Pays owners on time',
	'No surprise fees',
	'Answers within a day',
	'Finds good tenants'
];

export const loadingManager = {
	stats: STAT_LABELS.map((label) => ({ label })),
	ratings: RATING_LABELS.map((label) => ({ label }))
};

export function toManager(m) {
	const reviewed = m.reviews > 0;
	return {
		id: m.id,
		market: m.market,
		name: m.name,
		meta: [m.area, m.fees].filter(Boolean).join(' · '),
		stats: [
			{ label: STAT_LABELS[0], value: reviewed ? m.overall.toFixed(1) : '—' },
			{ label: STAT_LABELS[1], value: lateLabel(m.late_months, m.months) },
			{ label: m.reviews === 1 ? 'owner reviewed' : STAT_LABELS[2], value: String(m.reviews) }
		],
		ratings: reviewed
			? [
					{ label: RATING_LABELS[0], value: m.ratings.pays_on_time },
					{ label: RATING_LABELS[1], value: m.ratings.no_surprise_fees },
					{ label: RATING_LABELS[2], value: m.ratings.answers_fast },
					{ label: RATING_LABELS[3], value: m.ratings.good_tenants }
				]
			: [],
		review: m.featured
			? {
					avatarSrc: m.featured.avatar_url,
					handle: m.featured.handle,
					verified: false,
					context: [
						`${plural(m.featured.doors, 'door', 'doors')} with them`,
						tenure(m.featured.months),
						reviewDate(m.featured.updated_at)
					]
						.filter(Boolean)
						.join(' · '),
					text: m.featured.body
				}
			: null
	};
}

export async function listManagers(market = 'PHX') {
	try {
		const body = await get(`/managers?market=${encodeURIComponent(market)}`, { auth: true });
		return (body?.managers ?? []).map(toManager);
	} catch {
		return [];
	}
}

export async function listZips() {
	try {
		const body = await get('/prices');
		return (body?.zips ?? []).map((z) => ({ id: z.zip, label: z.zip }));
	} catch {
		return [];
	}
}

export async function listPrices(zip) {
	try {
		const body = await get(`/prices/${encodeURIComponent(zip)}`);
		const asOf = body?.as_of
			? new Date(`${body.as_of}T00:00:00`).toLocaleDateString('en-US', {
					month: 'short',
					year: 'numeric'
				})
			: '';
		return {
			prices: (body?.prices ?? []).map((p) => ({
				label: p.label,
				median: p.median,
				low: p.low,
				high: p.high,
				reports: p.reports
			})),
			source: `What members reported paying · ${body?.min_reports ?? 3}+ members per price${asOf ? ` · ${asOf}` : ''}`
		};
	} catch {
		return { prices: [], source: '' };
	}
}

export async function sharedDeal(token, fetcher = fetch) {
	try {
		const res = await fetcher(`/api/v1/shared-deals/${encodeURIComponent(token)}`);
		if (!res.ok) return null;
		const { deal } = await res.json();
		const first = deal.sender_name.split(' ')[0];
		return {
			senderName: deal.sender_name,
			image: deal.image,
			imageAlt: deal.image_alt,
			statement: deal.statement,
			breakdown: deal.breakdown,
			caption: deal.caption,
			ctaLabel: `Text ${first} a question`,
			phone: deal.phone
		};
	} catch {
		return null;
	}
}

export async function listPricedServices() {
	try {
		const body = await get('/prices');
		return (body?.services ?? []).map((s) => ({ id: s.id, label: s.label }));
	} catch {
		return [];
	}
}

export async function reportPrice({ zip, service, amount, paidOn }) {
	const token = await getToken().catch(() => null);
	const headers = { 'Content-Type': 'application/json' };
	if (token) headers.Authorization = `Bearer ${token}`;
	let res;
	try {
		res = await fetch('/api/v1/prices', {
			method: 'POST',
			headers,
			body: JSON.stringify({ zip, service, amount, paid_on: paidOn })
		});
	} catch {
		return { ok: false, error: 'Can’t reach RealTalk right now. Check your connection.' };
	}
	if (res.ok) return { ok: true };
	const body = await res.json().catch(() => ({}));
	const message = body?.error ?? 'Something went wrong.';
	return {
		ok: false,
		status: res.status,
		error: message.charAt(0).toUpperCase() + message.slice(1) + '.'
	};
}
