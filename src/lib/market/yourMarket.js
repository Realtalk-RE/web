import { niceScale } from '#lib/market/data.js';
import { monthLabel } from '#lib/market/figures.js';

const short = (n) => {
	if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
	if (n >= 10_000) return `${Math.round(n / 1000)}K`;
	return Math.round(n).toLocaleString('en-US');
};

export const FIGURES = {
	price: {
		label: 'Home prices',
		chip: 'Prices',
		format: (n) => `$${short(n)}`,
		long: (n) => `$${Math.round(n).toLocaleString('en-US')}`
	},
	rent: {
		label: 'Rent',
		chip: 'Rent',
		format: (n) => `$${Math.round(n).toLocaleString('en-US')}`,
		long: (n) => `$${Math.round(n).toLocaleString('en-US')} a month`
	},
	dom: {
		label: 'Days on market',
		chip: 'Days on market',
		format: (n) => `${Math.round(n)} days`,
		long: (n) => `${Math.round(n)} days`
	},
	inventory: {
		label: 'Homes for sale',
		chip: 'Inventory',
		format: (n) => short(n),
		long: (n) => Math.round(n).toLocaleString('en-US')
	}
};

export const FIGURE_ORDER = ['price', 'rent', 'dom', 'inventory'];

const arrow = (pct) => (pct > 0 ? '↑' : pct < 0 ? '↓' : '→');

export function changeLabel(pct) {
	if (pct === null || pct === undefined) return '';
	return `${arrow(pct)} ${Math.abs(pct).toFixed(1)}% in a year`;
}

export function stats(market) {
	return FIGURE_ORDER.map((id) => market.figures.find((f) => f.id === id))
		.filter(Boolean)
		.map((f) => ({
			label:
				f.change_1y === null
					? FIGURES[f.id].chip
					: `${FIGURES[f.id].chip} ${changeLabel(f.change_1y).replace(' in a year', '')}`,
			value: FIGURES[f.id].format(f.value)
		}));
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
	const by = Object.fromEntries(market.figures.map((f) => [f.id, f]));
	const parts = ['price', 'rent', 'inventory']
		.filter((id) => by[id]?.change_1y !== null && by[id]?.change_1y !== undefined)
		.map((id) => SENTENCES[id](Math.round(by[id].change_1y * 10) / 10));
	const dom = by.dom ? `Homes take about ${Math.round(by.dom.value)} days to sell.` : '';
	if (!parts.length) return dom;
	const first =
		parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;
	return `${first.charAt(0).toUpperCase()}${first.slice(1)}. ${dom}`.trim();
}

const monthOf = (ym) => {
	const [y, m] = ym.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1, 1));
};
const monthName = (d, opts) => d.toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });

export function chart(market, figure) {
	const line = figure?.line;
	if (!line || line.values.length < 2) return null;
	const meta = FIGURES[figure.id];
	const values = line.values;
	const months = line.months.map(monthOf);
	const first = values[0];
	const last = values.at(-1);
	const diff = last - first;
	const pct = first ? (Math.abs(diff) / first) * 100 : 0;
	const { lo, hi } = niceScale(values);
	const n = months.length;
	const span = n - 1 >= 24 ? '2 years' : `${n - 1} months`;
	return {
		title: `${market.name} ${meta.label.toLowerCase()}`,
		value: meta.format(last),
		change: `${diff >= 0 ? '+' : '−'}${pct.toFixed(1)}% in ${span}`,
		up: diff >= 0,
		points: values,
		min: lo,
		max: hi,
		xTicks: [
			`${monthName(months[0], { month: 'short' })} ’${String(months[0].getUTCFullYear()).slice(2)}`,
			monthName(months[Math.floor((n - 1) / 2)], { month: 'short' }),
			`${monthName(months[n - 1], { month: 'short' })} ’${String(months[n - 1].getUTCFullYear()).slice(2)}`
		],
		tips: months.map(
			(d, i) => `${monthName(d, { month: 'short', year: 'numeric' })} · ${meta.long(values[i])}`
		),
		label: `${market.name} ${meta.label.toLowerCase()} over the last ${span}, ${diff >= 0 ? 'up' : 'down'} ${pct.toFixed(1)} percent`
	};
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
