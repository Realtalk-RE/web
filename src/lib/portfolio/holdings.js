const MISSING = '—';
const MAX_ALLOCATION_PARTS = 4;
const OTHER_LABEL = 'Other';
const MINUS = '−';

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

export function money(n) {
	const rounded = Math.round(n);
	return `${rounded < 0 ? MINUS : ''}$${Math.abs(rounded).toLocaleString('en-US')}`;
}

export function signed(n) {
	const rounded = Math.round(n);
	return rounded > 0 ? `+${money(rounded)}` : money(rounded || 0);
}

function percentParts(n) {
	const text = Math.abs(n).toFixed(1);
	const sign = text === '0.0' ? '' : n < 0 ? MINUS : '+';
	return { sign, text: `${text}%` };
}

export function signedPercent(n) {
	const { sign, text } = percentParts(n);
	return `${sign}${text}`;
}

export function plainPercent(n) {
	const { sign, text } = percentParts(n);
	return `${sign === MINUS ? MINUS : ''}${text}`;
}

const FORMATTERS = { money, signed, pct: signedPercent, plain: plainPercent };
const TONED_KINDS = new Set(['signed', 'pct']);

const ratio = (top, bottom) => (bottom > 0 ? (top / bottom) * 100 : null);
const sumOf = (items, amountOf) => items.reduce((total, item) => total + amountOf(item), 0);
const sumOrUnknown = (items, amountOf) => (items.length ? sumOf(items, amountOf) : null);
const hasCashInvested = (m) => m.paid !== null && m.paid - m.loan > 0;

export function metricsOf(property, now = Date.now()) {
	const value = property.value > 0 ? property.value : null;
	const paid = property.purchase_price > 0 ? property.purchase_price : null;
	const loan = property.loan_balance ?? 0;
	const rent = property.monthly_rent ?? 0;
	const mortgage = property.monthly_mortgage ?? 0;
	const costs = property.monthly_expenses ?? 0;
	const cashFlow = rent - mortgage - costs;
	const gain = paid === null || value === null ? null : value - paid;
	const yearAgo = value === null ? null : yearAgoValue(property.history, now);
	return {
		value,
		paid,
		loan,
		rent,
		mortgage,
		costs,
		cashFlow,
		equity: value === null ? null : value - loan,
		gain,
		gainPct: gain === null ? null : ratio(gain, paid),
		cap: value === null ? null : ratio((rent - costs) * 12, value),
		coc: paid !== null && paid - loan > 0 ? ratio(cashFlow * 12, paid - loan) : null,
		yr: yearAgo === null ? null : value - yearAgo,
		yrPct: yearAgo > 0 ? ratio(value - yearAgo, yearAgo) : null,
		trend: trendPoints(property.history, now)
	};
}

function totalTrend(properties, now) {
	const year = chartCoverage(properties, YEAR_RANGE, now);
	return year.covered === year.total ? trendPoints(year.series, now) : null;
}

export function totalsOf(properties, now = Date.now()) {
	const all = properties.map((p) => metricsOf(p, now));
	const valued = all.filter((m) => m.value !== null);
	const withGain = all.filter((m) => m.gain !== null);
	const withYear = all.filter((m) => m.yr !== null);
	const invested = all.filter(hasCashInvested);
	const sum = (key) => sumOf(all, (m) => m[key]);
	const value = sumOrUnknown(valued, (m) => m.value);
	const gain = sumOrUnknown(withGain, (m) => m.gain);
	const paid = sumOrUnknown(withGain, (m) => m.paid);
	const yr = sumOrUnknown(withYear, (m) => m.yr);
	const yearBase = sumOf(withYear, (m) => m.value - m.yr);
	const coc = ratio(
		sumOf(invested, (m) => m.cashFlow) * 12,
		sumOf(invested, (m) => m.paid - m.loan)
	);
	return {
		value,
		paid,
		loan: sum('loan'),
		rent: sum('rent'),
		mortgage: sum('mortgage'),
		costs: sum('costs'),
		cashFlow: sum('cashFlow'),
		equity: sumOrUnknown(valued, (m) => m.equity),
		gain,
		gainPct: gain === null ? null : ratio(gain, paid),
		cap: ratio(sumOf(valued, (m) => m.rent - m.costs) * 12, value),
		coc,
		yr,
		yrPct: yr === null ? null : ratio(yr, yearBase),
		trend: totalTrend(properties, now),
		count: all.length,
		missing: {
			value: all.length - valued.length,
			gain: all.length - withGain.length,
			yr: all.length - withYear.length,
			coc: all.length - invested.length
		}
	};
}

const propertyCount = (n) => `${n} ${n === 1 ? 'property' : 'properties'}`;

export function unvaluedNote(properties) {
	const unvalued = properties.filter((p) => !(p.value > 0));
	if (!unvalued.length) return null;
	const [{ id, name }] = unvalued;
	let text = `${name} has no value. Value, equity and cap rate totals leave it out.`;
	if (properties.length === 1) {
		text = `${name} has no value. Add one to see its value, equity and cap rate.`;
	} else if (unvalued.length > 1) {
		text = `${propertyCount(unvalued.length)} have no value. Value, equity and cap rate totals leave them out.`;
	}
	return { id, name, text };
}

const EXCLUSIONS = {
	gain: (n) => `Gain and You paid leave out ${propertyCount(n)} with no purchase price or value.`,
	yr: (n) => `1Y change leaves out ${propertyCount(n)} without a year of value history.`,
	coc: (n) =>
		`Cash-on-cash leaves out ${propertyCount(n)} with no cash left in or no purchase price.`
};

export function exclusionNotes(totals, keys) {
	return keys
		.filter((key) => EXCLUSIONS[key] && totals[key] !== null && totals.missing[key] > 0)
		.map((key) => EXCLUSIONS[key](totals.missing[key]));
}

export function headlineOf(totals) {
	if (totals.gain === null) {
		return { text: `${signed(totals.cashFlow)} a month`, up: totals.cashFlow > 0 };
	}
	const left = totals.missing?.gain ?? 0;
	const scope = left ? `, on ${totals.count - left} of ${propertyCount(totals.count)}` : '';
	return {
		text: `${signed(totals.gain)} (${signedPercent(totals.gainPct)}) since you bought${scope}`,
		up: totals.gain > 0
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

const isUnknown = (amount) => amount === null || amount === undefined;

export function sortHoldings(holdings, sort) {
	const direction = sort.dir === 'asc' ? 1 : -1;
	const byTitle = (a, b) => a.title.localeCompare(b.title, 'en-US', { numeric: true });
	return [...holdings].sort((a, b) => {
		if (sort.key === 'title') return direction * byTitle(a, b);
		const x = a.metrics[sort.key];
		const y = b.metrics[sort.key];
		if (isUnknown(x) || isUnknown(y)) return isUnknown(x) - isUnknown(y) || byTitle(a, b);
		return direction * (x - y) || byTitle(a, b);
	});
}

const directionWords = (sort) => {
	if (sort.key === 'title') return sort.dir === 'asc' ? 'A to Z' : 'Z to A';
	return sort.dir === 'asc' ? 'low to high' : 'high to low';
};

export function sortNote(view, sort) {
	const label =
		sort.key === 'title' ? 'property' : COLUMN_SETS[view].find((c) => c.key === sort.key).label;
	return `Sorted by ${label}, ${directionWords(sort)}`;
}

export const PHONE_METRICS = [
	{ id: 'yr', label: '1Y', key: 'yrPct', kind: 'pct', name: '1Y change' },
	{ id: 'cashFlow', label: 'Cash flow', key: 'cashFlow', kind: 'signed', name: 'cash flow' },
	{ id: 'equity', label: 'Equity', key: 'equity', kind: 'money', name: 'equity' }
];
export const DEFAULT_PHONE_METRIC = 'cashFlow';
const PER_MONTH = new Set(['cashFlow']);

export function phoneListOf(holdings, metricId) {
	const metric = PHONE_METRICS.find((m) => m.id === metricId);
	const sort = { key: metric.key, dir: 'desc' };
	const rows = sortHoldings(holdings, sort).map((h) => {
		const detail = cellOf(metric.kind, h.metrics[metric.key]);
		const suffix = PER_MONTH.has(metric.id) ? '/mo' : '';
		return {
			id: h.id,
			image: h.image,
			title: h.title,
			city: h.sub,
			value: cellOf('money', h.metrics.value).text,
			detail: `${detail.text}${suffix}`,
			tone: detail.tone,
			points: h.metrics.trend ?? undefined,
			href: h.href
		};
	});
	return { rows, note: `Sorted by ${metric.name}, ${directionWords(sort)}` };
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
		{ label: 'Value', value: cellOf('money', totals.value).text },
		totals.paid === null ? null : { label: 'You paid', value: money(totals.paid) },
		totals.gain === null
			? null
			: {
					label: 'Gain since you bought',
					value: `${signed(totals.gain)} · ${signedPercent(totals.gainPct)}`,
					up: totals.gain > 0
				},
		{ label: 'Loan balance', value: money(totals.loan) },
		{ label: 'Equity', value: cellOf('money', totals.equity).text },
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
const YEAR_RANGE = RANGES.find((r) => r.days === YEAR_DAYS);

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

const startOf = (property) => timeOf(property.history[0]);
const latestStart = (properties) => Math.max(...properties.map(startOf));

export function portfolioSeries(properties) {
	const tracked = properties.filter((p) => p.history?.length);
	if (!tracked.length) return [];
	const sharedStart = latestStart(tracked);
	const dates = [...new Set(tracked.flatMap((p) => p.history.map((point) => point.date)))]
		.filter((date) => Date.parse(date) >= sharedStart)
		.sort();
	return dates.map((date) => ({
		date,
		value: sumOf(tracked, (p) => valueOnOrBefore(p.history, Date.parse(date)))
	}));
}

export function sliceRange(series, range, now) {
	if (!Number.isFinite(range.days)) return series;
	const since = now - range.days * DAY_MS;
	const inside = series.filter((p) => timeOf(p) >= since);
	const before = series.filter((p) => timeOf(p) < since).at(-1);
	return before ? [before, ...inside] : inside;
}

export function chartCoverage(properties, range, now) {
	const tracked = properties.filter((p) => p.history?.length > 1);
	const days = Number.isFinite(range.days) ? range.days : YEAR_DAYS;
	const spanning = tracked.filter((p) => startOf(p) <= now - days * DAY_MS);
	const covered = spanning.length ? spanning : tracked;
	return {
		series: sliceRange(portfolioSeries(covered), range, now),
		covered: covered.length,
		total: properties.length
	};
}

export function coverageNote({ covered, total }) {
	if (!covered || covered === total) return '';
	return `Chart covers ${covered} of ${propertyCount(total)}`;
}

const MIN_TICK_SPREAD = 2;
const FLAT_PADDING_SHARE = 0.01;
const dateLabel = (options) => (point) =>
	new Date(point.date).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
const fullDate = dateLabel({ month: 'short', day: 'numeric', year: 'numeric' });
const monthDate = dateLabel({ month: 'short', year: 'numeric' });

function chartDomain(values) {
	const lo = Math.min(...values);
	const hi = Math.max(...values);
	if (hi - lo >= MIN_TICK_SPREAD) return { min: lo, max: hi };
	const padding = Math.max(MIN_TICK_SPREAD, Math.round(Math.abs(hi) * FLAT_PADDING_SHARE));
	return { min: lo - padding, max: hi + padding };
}

function dateTicks(series) {
	const middle = Math.floor(series.length / 2);
	const chosen = [...new Set([0, middle, series.length - 1])].map((index) => series[index]);
	const months = chosen.map(monthDate);
	return new Set(months).size === months.length ? months : chosen.map(fullDate);
}

const SHORTEN_TICKS_FROM = 100_000;
const DOMAIN_MARGIN_SHARE = 0.06;
const STEP_MULTIPLES = [1, 2, 2.5, 5, 10];
const shortMoney = new Intl.NumberFormat('en-US', {
	style: 'currency',
	currency: 'USD',
	notation: 'compact',
	maximumFractionDigits: 2
});

function niceDomain({ min: lo, max: hi }) {
	const spread = hi - lo;
	const margin = spread * DOMAIN_MARGIN_SHARE;
	const start = Math.floor(Math.log10(spread / 4));
	for (let power = start; power < start + 12; power++) {
		for (const multiple of STEP_MULTIPLES) {
			const step = multiple * 10 ** power;
			const min = Math.floor((lo - margin) / step) * step;
			if (min + 2 * step >= hi + margin) return { min, max: min + 2 * step };
		}
	}
	return { min: lo, max: hi };
}

function valueTicks({ min, max }) {
	const values = [max, (max + min) / 2, min];
	if (max < SHORTEN_TICKS_FROM) return values.map(money);
	const short = values.map((value) => shortMoney.format(value));
	return new Set(short).size === short.length ? short : values.map(money);
}

export function chartOf(series) {
	if (series.length < 2) return null;
	const first = series[0].value;
	const last = series.at(-1).value;
	const { min, max } = niceDomain(chartDomain(series.map((p) => p.value)));
	return {
		points: series.map((p) => p.value),
		tips: series.map((p) => `${fullDate(p)} · ${money(p.value)}`),
		min,
		max,
		yTicks: valueTicks({ min, max }),
		xTicks: dateTicks(series),
		change: `${signed(last - first)} (${first > 0 ? signedPercent(((last - first) / first) * 100) : MISSING})`,
		up: last >= first,
		last
	};
}

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

const trendOf = (amount) => (amount > 0 ? 'up' : amount < 0 ? 'down' : '');

export function cityOf(properties) {
	return properties.map((p) => {
		const { rent, cashFlow } = metricsOf(p);
		return {
			id: p.id,
			title: p.name,
			type: p.type,
			market: p.market,
			units: p.units,
			rented: rent > 0,
			sub: [p.city, plural(p.units, 'door', 'doors')].filter(Boolean).join(' · '),
			status: rent > 0 ? `Rent ${money(rent)}` : 'No rent entered',
			figure: `${signed(cashFlow)} / mo`,
			trend: trendOf(cashFlow)
		};
	});
}

export function citySummary(properties, totals) {
	const doors = properties.reduce((total, p) => total + p.units, 0);
	return {
		title: `${plural(properties.length, 'property', 'properties')} · ${plural(doors, 'door', 'doors')}`,
		detail: `Cash flow ${signed(totals.cashFlow)} / mo`
	};
}

export const PORTFOLIO_GROUPS = [
	{ title: 'Equity', labels: ['You paid', 'Loan balance', 'Equity'], notes: ['gain'] },
	{ title: 'Returns', labels: ['Cap rate', 'Cash-on-cash'], notes: ['coc'] }
];

export const DOOR_GROUPS = [
	{ title: 'Property', labels: ['Doors', 'You paid', 'Loan balance'] },
	{ title: 'Costs / mo', labels: ['Mortgage', 'Other costs'] },
	{ title: 'Returns', labels: ['Cap rate', 'Cash-on-cash'] }
];

export function figureGroups(figures, groups) {
	return groups
		.map(({ title, labels, notes = [] }) => ({
			title,
			notes,
			figures: labels.flatMap((label) => figures.filter((figure) => figure.label === label))
		}))
		.filter((group) => group.figures.length);
}
