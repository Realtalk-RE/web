const VISIT_KEY = 'rt-home-visit';
const RATE_TARGET_KEY = 'rt-rate-watch';

export const NEW_VISIT_MS = 30 * 60 * 1000;
export const JUMP_BACK_IN_SHOWN = 3;

const CLOSED_STAGES = ['vault', 'passed'];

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
		return;
	}
}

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

export function rememberEquity(equity) {
	const saved = readJson(VISIT_KEY, null);
	if (!saved || !Number.isFinite(equity)) return;
	writeJson(VISIT_KEY, { ...saved, equity });
}

export function readRateTarget() {
	const value = readJson(RATE_TARGET_KEY, null);
	return Number.isFinite(value) && value > 0 && value < 20 ? value : null;
}

export function saveRateTarget(value) {
	writeJson(RATE_TARGET_KEY, Number.isFinite(value) && value > 0 && value < 20 ? value : null);
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const money = (n) => `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

export function shortTime(at, now = Date.now()) {
	const mins = Math.max(0, Math.round((now - at) / 60000));
	if (mins < 60) return `${Math.max(1, mins)}m ago`;
	const hours = Math.round(mins / 60);
	if (hours < 24) return `${hours}h ago`;
	if (hours < 48) return 'Yesterday';
	return new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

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

const dealToJump = (deal) => ({
	id: deal.id,
	at: Date.parse(deal.updatedAt),
	kicker: deal.stageLabel ? `Deal Funnel · ${deal.stageLabel}` : 'Deal Funnel',
	headline: deal.title,
	detail: [deal.sub, deal.value].filter(Boolean).join(' · '),
	href: deal.href,
	action: 'Back to deal'
});

const resultToJump = (result) => ({
	id: `result:${result.at}`,
	at: Date.parse(result.at),
	kicker: 'Calculator',
	headline: result.name,
	detail: [result.label === result.name ? '' : result.label, result.value]
		.filter(Boolean)
		.join(' · '),
	href: result.href,
	action: 'Open results'
});

export function jumpBackIn({
	deals = [],
	results = [],
	now = Date.now(),
	limit = JUMP_BACK_IN_SHOWN
}) {
	const open = deals.filter((d) => !CLOSED_STAGES.includes(d.stage)).map(dealToJump);
	const shown = new Set(open.map((d) => d.id));
	const runs = results.map(resultToJump).filter((r) => !shown.has(r.id));
	return [...open, ...runs]
		.filter((item) => Number.isFinite(item.at) && item.href)
		.sort((a, b) => b.at - a.at)
		.slice(0, limit)
		.map((item) => ({ ...item, time: shortTime(item.at, now) }));
}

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

export function runDealHref(metrics = {}) {
	const q = new URLSearchParams();
	if (Number.isFinite(metrics.median_price))
		q.set('price', String(Math.round(metrics.median_price)));
	if (Number.isFinite(metrics.median_rent)) q.set('rent', String(Math.round(metrics.median_rent)));
	const query = q.toString();
	return `/analyze/cash-flow${query ? `?${query}` : ''}`;
}
