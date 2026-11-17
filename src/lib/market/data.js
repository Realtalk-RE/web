// Market data from apps/server's GET /api/v1/markets/{code}/rent: monthly median rent per
// metro (Zillow Observed Rent Index), shaped here into TrendChart's props — value, change over
// the period, a rounded scale with three ticks, month labels and one tooltip label per point.
import { cached } from '#lib/cache.js';

const dollars = (v) => `$${Math.round(v).toLocaleString('en-US')}`;

/** "2026-09" → a UTC Date on the first of the month. */
const monthOf = (ym) => {
	const [y, m] = ym.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, 1));
};
const monthName = (d, opts) => d.toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });

/**
 * A scale from `lo` to `hi` that holds every value with three evenly spaced, round ticks
 * (TrendChart draws three rules).
 */
export function niceScale(values) {
	const min = Math.min(...values);
	const max = Math.max(...values);
	for (const step of [5, 10, 25, 50, 100, 200, 250, 500, 1000]) {
		const lo = Math.floor(min / step) * step;
		let hi = Math.ceil(max / step) * step;
		if (hi === lo) hi += 2 * step;
		if (((hi - lo) / step) % 2) hi += step;
		if ((hi - lo) / step <= 4) return { lo, hi, ticks: [hi, (lo + hi) / 2, lo] };
	}
	return { lo: min, hi: max, ticks: [max, (min + max) / 2, min] };
}

/** The API's response as TrendChart props (plus market, source and sourceHref). */
export function toTrend(body) {
	const values = body.points.map((p) => p.value);
	const months = body.points.map((p) => monthOf(p.month));
	const first = values[0];
	const last = values.at(-1);
	const diff = last - first;
	const pct = first ? (Math.abs(diff) / first) * 100 : 0;
	const { lo, hi, ticks } = niceScale(values);
	const n = months.length;
	const up = diff >= 0;

	return {
		market: body.market,
		title: `${body.name} ${body.metric.toLowerCase()}`,
		value: dollars(last),
		change: `${dollars(Math.abs(diff))} · ${pct.toFixed(1)}%`,
		up,
		points: values,
		min: lo,
		max: hi,
		yTicks: ticks.map(dollars),
		xTicks: [
			monthName(months[0], { month: 'short' }) + ` ’${String(months[0].getUTCFullYear()).slice(2)}`,
			monthName(months[Math.floor((n - 1) / 2)], { month: 'short' }),
			monthName(months[n - 1], { month: 'short' })
		],
		tips: months.map(
			(d, i) => `${monthName(d, { month: 'short', year: 'numeric' })} · ${dollars(values[i])}`
		),
		label: `${body.name} ${body.metric.toLowerCase()}, last ${n - 1} months, ${up ? 'up' : 'down'} ${pct.toFixed(1)} percent`,
		source: body.source,
		sourceHref: body.source_url
	};
}

/** A market's rent trend (default Phoenix, last 12 months), or null when it can't load. */
export async function getMarketTrend(code = 'PHX', months = 12) {
	try {
		const body = await cached(`market:rent:${code}:${months}`, async () => {
			const res = await fetch(`/api/v1/markets/${encodeURIComponent(code)}/rent?months=${months}`);
			if (!res.ok) throw new Error('Could not load market data.');
			return res.json();
		});
		return body?.points?.length > 1 ? toTrend(body) : null;
	} catch {
		return null;
	}
}
