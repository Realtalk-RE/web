const MISSING = '—';
const MAX_ALLOCATION_PARTS = 4;
const OTHER_LABEL = 'Other';

export const VIEWS = [
	{ id: 'overview', label: 'Overview' },
	{ id: 'performance', label: 'Performance' },
	{ id: 'cashflow', label: 'Cash flow' }
];

export const COLUMN_SETS = {
	overview: [
		{ key: 'value', label: 'Value', kind: 'money' },
		{ key: 'yr', label: 'Change · 1Y', kind: 'signed' },
		{ key: 'yrPct', label: '% change', kind: 'pct' },
		{ key: 'cashFlow', label: 'Cash flow / mo', kind: 'signed' },
		{ key: 'equity', label: 'Equity', kind: 'money' }
	],
	performance: [
		{ key: 'paid', label: 'You paid', kind: 'money' },
		{ key: 'value', label: 'Value', kind: 'money' },
		{ key: 'gain', label: 'Gain', kind: 'signed' },
		{ key: 'gainPct', label: 'Gain %', kind: 'pct' },
		{ key: 'yr', label: 'Change · 1Y', kind: 'signed' },
		{ key: 'yrPct', label: '1Y %', kind: 'pct' }
	],
	cashflow: [
		{ key: 'rent', label: 'Rent / mo', kind: 'money' },
		{ key: 'mortgage', label: 'Mortgage', kind: 'money' },
		{ key: 'costs', label: 'Other costs', kind: 'money' },
		{ key: 'cashFlow', label: 'Cash flow / mo', kind: 'signed' },
		{ key: 'cap', label: 'Cap rate', kind: 'plain' },
		{ key: 'coc', label: 'Cash-on-cash', kind: 'plain' }
	]
};

export const money = (n) => `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;
export const signed = (n) => `${n < 0 ? '−' : '+'}${money(n)}`;
export const signedPercent = (n) => `${n < 0 ? '−' : '+'}${Math.abs(n).toFixed(1)}%`;
export const plainPercent = (n) => `${n.toFixed(1)}%`;

const FORMATTERS = { money, signed, pct: signedPercent, plain: plainPercent };
const TONED_KINDS = new Set(['signed', 'pct']);

const ratio = (top, bottom) => (bottom > 0 ? (top / bottom) * 100 : null);

export function metricsOf(property, now = Date.now()) {
	const value = property.value ?? 0;
	const paid = property.purchase_price ?? 0;
	const loan = property.loan_balance ?? 0;
	const rent = property.monthly_rent ?? 0;
	const mortgage = property.monthly_mortgage ?? 0;
	const costs = property.monthly_expenses ?? 0;
	const cashFlow = rent - mortgage - costs;
	const gain = paid > 0 && value > 0 ? value - paid : null;
	const yearAgo = yearAgoValue(property.history, now);
	return {
		value,
		paid: paid > 0 ? paid : null,
		loan,
		rent,
		mortgage,
		costs,
		cashFlow,
		equity: value - loan,
		gain,
		gainPct: gain === null ? null : ratio(gain, paid),
		cap: ratio((rent - costs) * 12, value),
		coc: paid - loan > 0 ? ratio(cashFlow * 12, paid - loan) : null,
		yr: yearAgo === null ? null : value - yearAgo,
		yrPct: yearAgo > 0 ? ratio(value - yearAgo, yearAgo) : null,
		trend: trendPoints(property.history, now)
	};
}

export function totalsOf(properties, now = Date.now()) {
	const all = properties.map((p) => metricsOf(p, now));
	const withYear = all.filter((m) => m.yr !== null);
	const yr = withYear.length ? withYear.reduce((t, m) => t + m.yr, 0) : null;
	const yearBase = withYear.reduce((t, m) => t + m.value - m.yr, 0);
	const sum = (key) => all.reduce((total, m) => total + (m[key] ?? 0), 0);
	const withGain = all.filter((m) => m.gain !== null);
	const gain = withGain.length ? withGain.reduce((total, m) => total + m.gain, 0) : null;
	const paidWithGain = withGain.reduce((total, m) => total + m.paid, 0);
	const invested = all
		.filter((m) => m.paid !== null && m.paid - m.loan > 0)
		.reduce((total, m) => total + (m.paid - m.loan), 0);
	const investedCashFlow = all
		.filter((m) => m.paid !== null && m.paid - m.loan > 0)
		.reduce((total, m) => total + m.cashFlow, 0);
	const value = sum('value');
	return {
		value,
		paid: withGain.length ? paidWithGain : null,
		loan: sum('loan'),
		rent: sum('rent'),
		mortgage: sum('mortgage'),
		costs: sum('costs'),
		cashFlow: sum('cashFlow'),
		equity: sum('equity'),
		gain,
		gainPct: gain === null ? null : ratio(gain, paidWithGain),
		cap: ratio((sum('rent') - sum('costs')) * 12, value),
		coc: ratio(investedCashFlow * 12, invested),
		yr,
		yrPct: yr === null ? null : ratio(yr, yearBase),
		trend: trendPoints(portfolioSeries(properties), now)
	};
}

export function cellOf(kind, amount) {
	if (amount === null || amount === undefined) return { text: MISSING };
	return {
		text: FORMATTERS[kind](amount),
		tone: TONED_KINDS.has(kind) && amount > 0 ? 'up' : undefined
	};
}

export function cellsFor(columns, metrics) {
	return Object.fromEntries(columns.map((c) => [c.key, cellOf(c.kind, metrics[c.key])]));
}

export function resolveSort(columns, sort) {
	if (sort.key === 'title' || columns.some((c) => c.key === sort.key)) return sort;
	return { key: columns[0].key, dir: 'desc' };
}

export function nextSort(current, key) {
	if (current.key === key) return { key, dir: current.dir === 'desc' ? 'asc' : 'desc' };
	return { key, dir: key === 'title' ? 'asc' : 'desc' };
}

export function sortHoldings(holdings, sort) {
	const direction = sort.dir === 'asc' ? 1 : -1;
	return [...holdings].sort((a, b) => {
		if (sort.key === 'title') return direction * a.title.localeCompare(b.title);
		const x = a.metrics[sort.key];
		const y = b.metrics[sort.key];
		if (x === null || x === undefined) return 1;
		if (y === null || y === undefined) return -1;
		return direction * (x - y);
	});
}

export function allocationOf(properties, groupOf) {
	const byGroup = new Map();
	for (const property of properties) {
		const value = property.value ?? 0;
		if (value <= 0) continue;
		const group = groupOf(property) || OTHER_LABEL;
		byGroup.set(group, (byGroup.get(group) ?? 0) + value);
	}
	const total = [...byGroup.values()].reduce((a, b) => a + b, 0);
	if (!total) return [];
	const ranked = [...byGroup.entries()].sort((a, b) => b[1] - a[1]);
	const overflow = ranked.length > MAX_ALLOCATION_PARTS;
	const head = overflow ? ranked.slice(0, MAX_ALLOCATION_PARTS - 1) : ranked;
	const rest = overflow ? ranked.slice(MAX_ALLOCATION_PARTS - 1).reduce((a, [, v]) => a + v, 0) : 0;
	const parts = overflow ? [...head, [OTHER_LABEL, rest]] : head;
	return parts.map(([label, value]) => ({
		label,
		note: money(value),
		share: Math.round((value / total) * 100)
	}));
}

export function snapshotFigures(totals) {
	const figures = [
		{ label: 'Value', value: money(totals.value) },
		totals.paid === null ? null : { label: 'You paid', value: money(totals.paid) },
		totals.gain === null
			? null
			: {
					label: 'Gain since you bought',
					value: `${signed(totals.gain)} · ${signedPercent(totals.gainPct)}`,
					up: totals.gain > 0
				},
		{ label: 'Loan balance', value: money(totals.loan) },
		{ label: 'Equity', value: money(totals.equity) },
		{ label: 'Rent / mo', value: money(totals.rent) },
		{ label: 'Cash flow / mo', value: signed(totals.cashFlow), up: totals.cashFlow > 0 },
		totals.cap === null ? null : { label: 'Cap rate', value: plainPercent(totals.cap) },
		totals.coc === null ? null : { label: 'Cash-on-cash', value: plainPercent(totals.coc) }
	];
	return figures.filter(Boolean);
}

const DAY_MS = 86_400_000;
const YEAR_DAYS = 365;

export const RANGES = [
	{ id: '1M', label: '1M', days: 30 },
	{ id: '3M', label: '3M', days: 91 },
	{ id: '6M', label: '6M', days: 182 },
	{ id: '1Y', label: '1Y', days: YEAR_DAYS },
	{ id: 'ALL', label: 'ALL', days: Infinity }
];

const timeOf = (point) => Date.parse(point.date);

export function valueOnOrBefore(history, at) {
	let found = null;
	for (const point of history ?? []) {
		if (timeOf(point) > at) break;
		found = point.value;
	}
	return found;
}

export function yearAgoValue(history, now) {
	if (!history?.length || timeOf(history[0]) > now - YEAR_DAYS * DAY_MS) return null;
	return valueOnOrBefore(history, now - YEAR_DAYS * DAY_MS);
}

export function trendPoints(history, now) {
	const since = now - YEAR_DAYS * DAY_MS;
	const recent = (history ?? []).filter((p) => timeOf(p) >= since).map((p) => p.value);
	return recent.length > 1 ? recent : null;
}

export function portfolioSeries(properties) {
	const dates = [
		...new Set(properties.flatMap((p) => (p.history ?? []).map((point) => point.date)))
	].sort();
	return dates.map((date) => ({
		date,
		value: properties.reduce(
			(total, p) => total + (valueOnOrBefore(p.history, Date.parse(date)) ?? 0),
			0
		)
	}));
}

export function sliceRange(series, range, now) {
	if (!Number.isFinite(range.days)) return series;
	const since = now - range.days * DAY_MS;
	const inside = series.filter((p) => timeOf(p) >= since);
	const before = series.filter((p) => timeOf(p) < since).at(-1);
	return before ? [before, ...inside] : inside;
}

export function chartOf(series) {
	if (series.length < 2) return null;
	const first = series[0].value;
	const last = series.at(-1).value;
	const label = (p) =>
		new Date(p.date).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric',
			timeZone: 'UTC'
		});
	const short = (p) =>
		new Date(p.date).toLocaleDateString('en-US', {
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		});
	const lo = Math.min(...series.map((p) => p.value));
	const hi = Math.max(...series.map((p) => p.value));
	return {
		points: series.map((p) => p.value),
		tips: series.map((p) => `${label(p)} · ${money(p.value)}`),
		yTicks: [money(hi), money((hi + lo) / 2), money(lo)],
		xTicks: [short(series[0]), short(series[Math.floor(series.length / 2)]), short(series.at(-1))],
		change: `${signed(last - first)} (${first > 0 ? signedPercent(((last - first) / first) * 100) : '—'})`,
		up: last >= first,
		last
	};
}
