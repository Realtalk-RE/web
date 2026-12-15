import { monthLabel } from '#lib/market/figures.js';

const short = (n) => {
	if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
	if (n >= 10_000) return `${Math.round(n / 1000)}K`;
	return Math.round(n).toLocaleString('en-US');
};
const dollars = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const days = (n) => `${Math.round(n)} days`;

export const TABS = [
	{ id: 'price', label: 'Sales price', format: (n) => `$${short(n)}`, long: dollars },
	{ id: 'rent', label: 'Rents', format: dollars, long: (n) => `${dollars(n)} a month` },
	{ id: 'dom', label: 'Days on market', format: days, long: days },
	{
		id: 'supply',
		label: 'New supply',
		format: (n) => `${short(n)}/mo`,
		long: (n) => `${Math.round(n).toLocaleString('en-US')} new listings`
	}
];

const figureOf = (market, id) => market.figures.find((f) => f.id === id);

const arrow = (pct) => (pct > 0 ? '↑' : pct < 0 ? '↓' : '→');

function changeLabel(pct) {
	if (pct === null || pct === undefined) return '';
	return `${arrow(pct)} ${Math.abs(pct).toFixed(1)}% in a year`;
}

export function tabsFor(market) {
	return TABS.map(({ id, label, format }) => {
		const figure = figureOf(market, id);
		return {
			id,
			label,
			value: figure ? format(figure.value) : '—',
			changeLabel: changeLabel(figure?.change_1y)
		};
	});
}

export function combined(market) {
	const lines = TABS.map((tab) => ({ tab, line: figureOf(market, tab.id)?.line })).filter(
		({ line }) => line?.values?.length > 1
	);
	if (!lines.length) return null;
	const months = [...new Set(lines.flatMap(({ line }) => line.months))].sort();
	const series = lines.map(({ tab, line }) => {
		const at = new Map(line.months.map((m, i) => [m, line.values[i]]));
		const base = line.values[0];
		return {
			id: tab.id,
			label: tab.label,
			long: tab.long,
			raw: months.map((m) => at.get(m) ?? null),
			pct: months.map((m) => (at.has(m) && base ? ((at.get(m) - base) / base) * 100 : null))
		};
	});
	return { months, series, labels: months.map(monthName) };
}

const SENTENCES = {
	price: (p) =>
		p > 0
			? `Home prices are up ${p}% from a year ago`
			: p < 0
				? `Home prices are down ${-p}% from a year ago`
				: 'Home prices are flat over the year',
	rent: (p) => (p > 0 ? `rents are up ${p}%` : p < 0 ? `rents are down ${-p}%` : 'rents are flat'),
	inventory: (p) =>
		p > 0
			? `${p}% more homes are for sale`
			: p < 0
				? `${-p}% fewer homes are for sale`
				: 'the number of homes for sale is flat'
};

export function summary(market) {
	const parts = Object.keys(SENTENCES).flatMap((id) => {
		const change = figureOf(market, id)?.change_1y;
		return change === null || change === undefined
			? []
			: [SENTENCES[id](Math.round(change * 10) / 10)];
	});
	const dom = figureOf(market, 'dom');
	const pace = dom ? `Homes take about ${Math.round(dom.value)} days to sell.` : '';
	if (!parts.length) return pace;
	const first =
		parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
	return `${first.charAt(0).toUpperCase()}${first.slice(1)}. ${pace}`.trim();
}

function monthName(yearMonth) {
	const [year, month] = yearMonth.split('-').map(Number);
	return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
		timeZone: 'UTC',
		month: 'short',
		year: 'numeric'
	});
}

export function sourceLine(market) {
	const seen = new Map();
	for (const f of market.figures) if (!seen.has(f.source.name)) seen.set(f.source.name, f);
	return [...seen.values()].map((f) => ({
		name: f.source.name,
		href: f.source.url,
		asOf: monthLabel(f.as_of ?? '')
	}));
}
