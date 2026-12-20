import { env } from '$env/dynamic/public';
import { getToken } from 'svelte-clerk';
import { cached } from '#lib/cache.js';
import { scoresFor } from './scores.js';
import { derivedMetrics, rentalDemand } from './rental.js';

const SIGN_IN_LOAD_WAIT_MS = 6000;

async function authHeaders() {
	const preview = previewTier();
	const nobodyCanSignIn = !env.PUBLIC_CLERK_PUBLISHABLE_KEY;
	if (nobodyCanSignIn) return preview ? { 'x-preview-tier': preview } : {};
	try {
		const token = await Promise.race([
			getToken(),
			new Promise((resolve) => setTimeout(() => resolve(null), SIGN_IN_LOAD_WAIT_MS))
		]);
		return token ? { Authorization: `Bearer ${token}` } : {};
	} catch {
		return {};
	}
}

function previewTier() {
	try {
		const q = new URLSearchParams(location.search);
		if (q.get('locked') === '1') return 'free';
		if (q.get('plus') === '1') return 'plus';
	} catch {
		return '';
	}
	return '';
}

async function get(path) {
	const preview = previewTier();
	try {
		return await cached(
			`research:${preview}:${path}`,
			async () => {
				const res = await fetch(`/api/v1/research${path}`, { headers: await authHeaders() });
				if (res.status === 402) {
					const locked = new Error('locked');
					locked.body = { ...(await res.json().catch(() => ({}))), paywall: true };
					throw locked;
				}
				if (!res.ok) throw new Error('Could not load market research.');
				return res.json();
			},
			{ ttlMs: 10 * 60_000 }
		);
	} catch (err) {
		return err?.body?.paywall ? err.body : null;
	}
}

const withScores = (m) => {
	const metrics = { ...(m.metrics ?? {}), ...derivedMetrics(m.metrics ?? {}) };
	return {
		...m,
		metrics,
		scores: m.scores !== undefined ? m.scores : scoresFor(metrics),
		rental: m.rental !== undefined ? m.rental : rentalDemand(metrics)
	};
};

const memberPlanOf = (body) => body?.viewer?.tier ?? 'free';

export async function listMarkets() {
	const body = await get('/markets');
	return {
		markets: (body?.markets ?? []).map(withScores),
		asOf: body?.as_of ?? '',
		sources: body?.sources ?? [],
		viewerTier: memberPlanOf(body)
	};
}

export async function getMarket(id) {
	const body = await get(`/markets/${encodeURIComponent(id)}`);
	if (!body?.id) return null;
	return {
		...withScores(body),
		viewerTier: memberPlanOf(body),
		neighborhoods: (body.neighborhoods ?? []).map(withScores)
	};
}

export async function getNeighborhood(id, hood) {
	const body = await get(
		`/markets/${encodeURIComponent(id)}/neighborhoods/${encodeURIComponent(hood)}`
	);
	if (body?.paywall) return { paywall: true };
	return body?.id ? withScores(body) : null;
}

export async function searchPlaces(q) {
	if (!q.trim()) return [];
	const body = await get(`/search?q=${encodeURIComponent(q.trim())}`);
	return body?.results ?? [];
}

export async function recommended() {
	const body = await get('/recommended');
	return {
		approved: !!body?.approved,
		picks: (body?.picks ?? []).map(withScores),
		viewerTier: memberPlanOf(body)
	};
}

export const childrenOf = (markets, id) => markets.filter((m) => m.parent === id);

export function lineage(markets, market) {
	const chain = [];
	let at = markets.find((m) => m.id === market?.parent);
	while (at && chain.length < 3) {
		chain.unshift(at);
		at = markets.find((m) => m.id === at.parent);
	}
	return chain;
}

export const placeName = (m) => (m?.state ? `${m.name}, ${m.state}` : (m?.name ?? ''));

export async function getSnapshot(ids) {
	if (!ids?.length) return null;
	return get(`/snapshot?ids=${ids.map(encodeURIComponent).join(',')}`);
}

const COARSE_DEGREES = 1;

export async function findNearMe(coords) {
	const query = coords
		? `?${new URLSearchParams({
				lat: coords.latitude.toFixed(COARSE_DEGREES),
				lon: coords.longitude.toFixed(COARSE_DEGREES)
			})}`
		: '';
	return get(`/near-me${query}`);
}
