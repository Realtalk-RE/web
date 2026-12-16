import { monthLabel } from '#lib/market/figures.js';

const short = (n) => {
	if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
	if (n >= 10_000) return `${Math.round(n / 1000)}K`;
	return Math.round(n).toLocaleString('en-US');
};

export const FIGURES = {
	price: {
		label: 'Sales price',
		tab: 'Price',
		format: (n) => `$${short(n)}`,
		long: (n) => `$${Math.round(n).toLocaleString('en-US')}`
	},
	rent: {
		label: 'Rents',
		tab: 'Rents',
		format: (n) => `$${Math.round(n).toLocaleString('en-US')}`,
		long: (n) => `$${Math.round(n).toLocaleString('en-US')} a month`
	},
	dom: {
		label: 'Days on market',
		tab: 'Days',
		format: (n) => `${Math.round(n)} days`,
		long: (n) => `${Math.round(n)} days`
	},
	supply: {
		label: 'New supply',
		tab: 'Supply',
		format: (n) => `${short(n)}/mo`,
		long: (n) => `${Math.round(n).toLocaleString('en-US')} new listings`
	}
};

export const TABS = [
	{ id: 'price', color: 'var(--rt-blue)' },
	{ id: 'rent', color: 'var(--rt-up)' },
	{ id: 'dom', color: 'var(--rt-gold-3)' },
	{ id: 'supply', color: 'var(--rt-ink-2)' }
];

const arrow = (pct) => (pct > 0 ? '↑' : pct < 0 ? '↓' : '→');

export function changeLabel(pct) {
	if (pct === null || pct === undefined) return '';
	return `${arrow(pct)} ${Math.abs(pct).toFixed(1)}%`;
}

export function tabOptions() {
	return TABS.map((t) => ({ id: t.id, label: FIGURES[t.id].tab }));
}

export function statsFor(market) {
	return TABS.map((t) => {
		const f = market.figures.find((x) => x.id === t.id);
		const change = f ? changeLabel(f.change_1y) : '';
		return {
			label: change ? `${FIGURES[t.id].label} ${change}` : FIGURES[t.id].label,
			value: f ? FIGURES[t.id].format(f.value) : '—',
			tone: f?.change_1y > 0 && t.id !== 'dom' ? 'up' : undefined
		};
	});
}

export function combined(market) {
	const lines = TABS.map((t) => ({ tab: t, f: market.figures.find((x) => x.id === t.id) })).filter(
		({ f }) => f?.line?.values?.length > 1
	);
	if (!lines.length) return null;
	const months = [...new Set(lines.flatMap(({ f }) => f.line.months))].sort();
	const series = lines.map(({ tab, f }) => {
		const at = new Map(f.line.months.map((m, i) => [m, f.line.values[i]]));
		const base = f.line.values[0];
		return {
			id: tab.id,
			color: tab.color,
			label: FIGURES[tab.id].label,
			raw: months.map((m) => at.get(m) ?? null),
			pct: months.map((m) => (at.has(m) && base ? ((at.get(m) - base) / base) * 100 : null)),
			long: FIGURES[tab.id].long
		};
	});
	return {
		months,
		series,
		labels: months.map((m) => monthName(monthOf(m), { month: 'short', year: 'numeric' }))
	};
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

export function sourceLine(market) {
	const seen = new Map();
	for (const f of market.figures) if (!seen.has(f.source.name)) seen.set(f.source.name, f);
	return [...seen.values()].map((f) => ({
		name: f.source.name,
		href: f.source.url,
		asOf: monthLabel(f.as_of ?? '')
	}));
}
