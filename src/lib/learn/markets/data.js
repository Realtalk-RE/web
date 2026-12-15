/**
 * Market research data (docs/server-todo.md §11), served by this web service for now
 * (src/lib/server/research/serve.js) from Census data:
 *  - GET /api/v1/research/markets: every market with its tier, parent, scores, rental
 *    pattern and the few numbers the list shows
 *  - GET /api/v1/research/markets/{id}: one market (the top for free members, in full for Plus)
 *  - GET /api/v1/research/markets/{id}/neighborhoods/{hood}: one neighborhood (Plus; 402 if free)
 *  - GET /api/v1/research/search?q=: cities and zip codes
 *  - GET /api/v1/research/recommended: RealTalk Recommends
 *
 * Signed-in members only: requests carry the member's session token. When nothing can load,
 * the pages say "coming soon". Nothing here ever makes up a number.
 */
import { env } from '$env/dynamic/public';
import { getToken } from 'svelte-clerk';
import { cached } from '#lib/cache.js';
import { scoresFor } from './scores.js';
import { derivedMetrics, rentalDemand } from './rental.js';

// With no Clerk key (local dev, the test build) nobody can sign in, and getToken() would wait
// forever; with one, give sign-in a few seconds to load before asking without a token. On a local
// dev site everything is unlocked; ?locked=1 (free) or ?plus=1 previews what members see.
async function authHeaders() {
	const preview = previewTier();
	if (!env.PUBLIC_CLERK_PUBLISHABLE_KEY) return preview ? { 'x-preview-tier': preview } : {};
	try {
		const token = await Promise.race([
			getToken(),
			new Promise((resolve) => setTimeout(() => resolve(null), 6000))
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
		// not in a browser
	}
	return '';
}

/** The response body; { paywall: true, … } when it's for Plus (402); or null. */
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

// Adds the worked-out numbers (months of rental supply, year-over-year changes), and the scores
// and rental pattern unless the server already sent them.
const withScores = (m) => {
	const metrics = { ...(m.metrics ?? {}), ...derivedMetrics(m.metrics ?? {}) };
	return {
		...m,
		metrics,
		scores: m.scores !== undefined ? m.scores : scoresFor(metrics),
		rental: m.rental !== undefined ? m.rental : rentalDemand(metrics)
	};
};

/** The member's plan (free, plus or elite), from what the server said. Not a market's `tier`. */
const tierOf = (body) => body?.viewer?.tier ?? 'free';

/** { markets, asOf, sources, viewerTier } — markets is [] when nothing can load. */
export async function listMarkets() {
	const body = await get('/markets');
	return {
		markets: (body?.markets ?? []).map(withScores),
		asOf: body?.as_of ?? '',
		sources: body?.sources ?? [],
		viewerTier: tierOf(body)
	};
}

/**
 * One market: in full for Plus and Elite; for free members the top only, with `preview: true`.
 * Null when there's no research on it.
 */
export async function getMarket(id) {
	const body = await get(`/markets/${encodeURIComponent(id)}`);
	if (!body?.id) return null;
	return {
		...withScores(body),
		viewerTier: tierOf(body),
		neighborhoods: (body.neighborhoods ?? []).map(withScores)
	};
}

/** One neighborhood; { paywall: true } for free members; or null. */
export async function getNeighborhood(id, hood) {
	const body = await get(
		`/markets/${encodeURIComponent(id)}/neighborhoods/${encodeURIComponent(hood)}`
	);
	if (body?.paywall) return { paywall: true };
	return body?.id ? withScores(body) : null;
}

/** Cities and zip codes matching what was typed: [{ kind: 'market' | 'zip', id, name, … }]. */
export async function searchPlaces(q) {
	if (!q.trim()) return [];
	const body = await get(`/search?q=${encodeURIComponent(q.trim())}`);
	return body?.results ?? [];
}

/** RealTalk Recommends: { approved, picks, viewerTier }. */
export async function recommended() {
	const body = await get('/recommended');
	return {
		approved: !!body?.approved,
		picks: (body?.picks ?? []).map(withScores),
		viewerTier: tierOf(body)
	};
}

/** Markets whose parent is this one (secondaries of a metro, tertiaries of a secondary). */
export const childrenOf = (markets, id) => markets.filter((m) => m.parent === id);

/** This market's chain up to its major metro, top first. */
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
