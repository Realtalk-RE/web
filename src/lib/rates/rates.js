import { featureOn } from '#lib/features.js';

export const RATE_TYPES = [
	{ id: 'dscr', label: 'DSCR', apr: false },
	{ id: 'flip', label: 'Fix and flip', apr: false },
	{ id: 'primary', label: 'Primary residence', apr: true },
	{ id: 'investment', label: 'Investment property', apr: false },
	{ id: 'heloc', label: 'HELOC', apr: true }
];

const DEFAULT_RATE_TYPE = 'dscr';

const RATE_FOR = {
	'house-hack': 'primary',
	'home-cost': 'primary',
	flip: 'flip',
	rehab: 'flip'
};

export const rateTypeFor = (calculatorId) => RATE_FOR[calculatorId] ?? DEFAULT_RATE_TYPE;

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
