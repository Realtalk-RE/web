// The personal band at the top of the home feed (Master Spec, Feed "viewer-first order",
// October 24): Since your last visit, Your doors, Rate watch and Your markets this week.
// What we remember between visits lives in this browser until the server keeps it on the
// account (docs/server-todo.md §13).

const VISIT_KEY = 'rt-home-visit';
const RATE_TARGET_KEY = 'rt-rate-watch';

/** A gap this long between home visits starts a new visit. */
export const NEW_VISIT_MS = 30 * 60 * 1000;

function readJson(key, fallback) {
	try {
		const value = JSON.parse(localStorage.getItem(key) ?? 'null');
		return value ?? fallback;
	} catch {
		return fallback;
	}
}

function writeJson(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// storage blocked: the band still works for this page view
	}
}

/**
 * Marks this home visit and returns what the member had when the last visit began:
 * `{ at, equity }`, or null on a first visit. Reloads within NEW_VISIT_MS keep the same
 * "last visit", so the list doesn't empty itself on a refresh.
 * @param {number} [now]
 */
export function startVisit(now = Date.now()) {
	const saved = readJson(VISIT_KEY, null);
	const valid = saved && Number.isFinite(saved.seen);
	if (valid && now - saved.seen < NEW_VISIT_MS) {
		writeJson(VISIT_KEY, { ...saved, seen: now });
		return saved.prev ?? null;
	}
	const prev = valid ? { at: saved.seen, equity: saved.equity ?? null } : null;
	writeJson(VISIT_KEY, { seen: now, prev, equity: valid ? (saved.equity ?? null) : null });
	return prev;
}

/** Remembers the Vault's equity so the next visit can show how much it moved. */
export function rememberEquity(equity) {
	const saved = readJson(VISIT_KEY, null);
	if (!saved || !Number.isFinite(equity)) return;
	writeJson(VISIT_KEY, { ...saved, equity });
}

/** The member's Rate watch target (a percent), or null. */
export function readRateTarget() {
	const value = readJson(RATE_TARGET_KEY, null);
	return Number.isFinite(value) && value > 0 && value < 20 ? value : null;
}

export function saveRateTarget(value) {
	writeJson(RATE_TARGET_KEY, Number.isFinite(value) && value > 0 && value < 20 ? value : null);
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const money = (n) => `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

/** "2h ago", "Yesterday", "Mon" — the time column of the Since your last visit list. */
export function shortTime(at, now = Date.now()) {
	const mins = Math.max(0, Math.round((now - at) / 60000));
	if (mins < 60) return `${Math.max(1, mins)}m ago`;
	const hours = Math.round(mins / 60);
	if (hours < 24) return `${hours}h ago`;
	if (hours < 48) return 'Yesterday';
	return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * The Since your last visit rows, newest first: today's rate move, new episodes, replies
 * to the member's posts and how much their Vault equity moved. Only things that changed.
 * @param {{ since: number, now?: number, episodes?: any[], notifications?: any[],
 *   rate?: { label: string, rate: number, change: number|null } | null,
 *   equity?: number|null, lastEquity?: number|null }} input
 */
export function sinceLastVisit({
	since,
	now = Date.now(),
	episodes = [],
	notifications = [],
	rate = null,
	equity = null,
	lastEquity = null
}) {
	const rows = [];
	if (rate && Number.isFinite(rate.change) && rate.change !== 0) {
		const way = rate.change < 0 ? 'down' : 'up';
		rows.push({
			id: 'rate',
			at: now,
			time: 'Today',
			headline: `The ${rate.label} rate is ${way} ${Math.abs(rate.change).toFixed(3).replace(/0+$/, '')} points, to ${rate.rate}%`,
			href: '/rates'
		});
	}
	if (Number.isFinite(equity) && Number.isFinite(lastEquity) && equity !== lastEquity) {
		const diff = equity - lastEquity;
		rows.push({
			id: 'equity',
			at: now,
			time: 'Today',
			headline: `Your doors equity is ${diff > 0 ? 'up' : 'down'} ${money(diff)}, to ${money(equity)}`,
			href: '/portfolio'
		});
	}
	const replies = notifications.filter(
		(n) => !n.read && Date.parse(n.createdAt) > since && /repl|comment/i.test(n.kind)
	);
	if (replies.length) {
		const newest = Math.max(...replies.map((n) => Date.parse(n.createdAt)));
		rows.push({
			id: 'replies',
			at: newest,
			time: shortTime(newest, now),
			headline: `${plural(replies.length, 'new reply', 'new replies')} to your posts`,
			href: '/me/notifications'
		});
	}
	for (const e of episodes) {
		const at = Date.parse(e.publishedAt ?? '');
		if (!(at > since)) continue;
		rows.push({
			id: `ep-${e.id}`,
			at,
			time: shortTime(at, now),
			headline: `New episode${e.show ? ` of ${e.show}` : ''}: ${e.title}`,
			href: `/podcasts/${e.id}`
		});
	}
	return rows.sort((a, b) => b.at - a.at).slice(0, 6);
}

/** Up to three properties with the most value, for the Vault snapshot. */
export function topProperties(properties, metricsOf, count = 3) {
	return properties
		.map((p) => ({ p, m: metricsOf(p) }))
		.sort((a, b) => b.m.value - a.m.value)
		.slice(0, count)
		.map(({ p, m }) => ({
			id: p.id,
			time: money(m.value),
			headline: [p.name, p.city].filter(Boolean).join(' · '),
			href: `/doors/${p.id}`
		}));
}

/** The cash-flow calculator with the market's typical price and rent filled in. */
export function runDealHref(metrics = {}) {
	const q = new URLSearchParams();
	if (Number.isFinite(metrics.median_price))
		q.set('price', String(Math.round(metrics.median_price)));
	if (Number.isFinite(metrics.median_rent)) q.set('rent', String(Math.round(metrics.median_rent)));
	const query = q.toString();
	return `/analyze/cash-flow${query ? `?${query}` : ''}`;
}
