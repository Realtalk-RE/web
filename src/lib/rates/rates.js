import { featureOn } from '#lib/features.js';

// The One Brokerage's daily rates: entered once each morning by its staff, shown on the home
// feed, the rates page and filled into the calculators. Hidden until the server has them
// (feature "rates"; docs/server-todo.md "Daily rates").

export const RATE_TYPES = [
	{ id: 'dscr', label: 'DSCR', apr: false },
	{ id: 'flip', label: 'Fix and flip', apr: false },
	{ id: 'primary', label: 'Primary residence', apr: true },
	{ id: 'investment', label: 'Investment property', apr: false },
	{ id: 'heloc', label: 'HELOC', apr: true }
];

/** Which daily rate fills each calculator's rate box. Anything else with a rate uses DSCR. */
const RATE_FOR = {
	'house-hack': 'primary',
	'home-cost': 'primary',
	flip: 'flip',
	rehab: 'flip'
};

export const rateTypeFor = (calculatorId) => RATE_FOR[calculatorId] ?? 'dscr';

const STALE_DAYS = 3;
let cache = null;

function toRates(body) {
	const asOf = body?.as_of ? new Date(body.as_of) : null;
	if (!asOf || Number.isNaN(asOf.getTime())) return null;
	if ((Date.now() - asOf.getTime()) / 86400000 > STALE_DAYS) return null;
	const byType = Object.fromEntries(
		(body.rates ?? []).map((r) => [
			r.type,
			{
				type: r.type,
				rate: Number(r.rate),
				points: r.points == null ? null : Number(r.points),
				apr: r.apr == null ? null : Number(r.apr),
				change: r.change == null ? null : Number(r.change)
			}
		])
	);
	const rates = RATE_TYPES.filter((t) => Number.isFinite(byType[t.id]?.rate)).map((t) => ({
		...t,
		...byType[t.id],
		apr: t.apr ? byType[t.id].apr : null
	}));
	return rates.length ? { asOf, rates, history: body.history ?? [] } : null;
}

/** GET /api/v1/rates: today's rates, or null when they're off, missing or stale. */
export async function loadRates() {
	if (!featureOn('rates')) return null;
	if (cache) return cache;
	try {
		const res = await fetch('/api/v1/rates');
		if (!res.ok) return null;
		cache = toRates(await res.json());
		return cache;
	} catch {
		return null;
	}
}

export const asOfLabel = (date) =>
	date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export const pct = (n) => `${n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}%`;
