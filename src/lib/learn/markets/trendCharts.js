import { growthLabel, monthLabel } from '#lib/market/figures.js';

const int = (n) => Math.round(n).toLocaleString('en-US');

const CHARTS = [
	{ id: 'sales', title: 'Homes selling a month', format: int },
	{ id: 'price', title: 'Home value', format: (n) => `$${int(n)}` },
	{ id: 'rent', title: 'Rent', format: (n) => `$${int(n)}/mo` },
	{ id: 'inventory', title: 'Homes for sale', format: int },
	{ id: 'supply', title: 'New listings a month', format: int },
	{ id: 'dom', title: 'Days on market', format: (n) => `${int(n)} days` }
];

export const CHART_TABS = CHARTS.map(({ id, title }) => ({ id, label: title }));

const MIN_POINTS = 2;
const YEAR = 12;

function yearChange(values, given) {
	if (Number.isFinite(given)) return given;
	const before = values.at(-(YEAR + 1));
	if (!before) return null;
	return Math.round(((values.at(-1) - before) / before) * 1000) / 10;
}

function tick(month) {
	return monthLabel(month).replace(/\s\d{2}(\d{2})$/, ' ’$1');
}

export function trendCharts(figures = []) {
	const byId = new Map(figures.map((f) => [f.id, f]));
	return CHARTS.flatMap((spec) => {
		const figure = byId.get(spec.id);
		const values = figure?.line?.values;
		const months = figure?.line?.months;
		if (!values || !months || values.length < MIN_POINTS || values.length !== months.length)
			return [];
		const change = yearChange(values, figure.change_1y);
		const last = values.length - 1;
		const mid = Math.floor(last / 2);
		return [
			{
				id: spec.id,
				title: spec.title,
				value: spec.format(values[last]),
				change: change === null ? '' : growthLabel(change),
				period: 'past year',
				up: change === null ? values[last] >= values[0] : change >= 0,
				points: values,
				xTicks: [tick(months[0]), tick(months[mid]), tick(months[last])],
				tips: values.map((v, i) => `${monthLabel(months[i])} · ${spec.format(v)}`),
				label: `${spec.title}, ${monthLabel(months[0])} to ${monthLabel(months[last])}, now ${spec.format(values[last])}`,
				source: figure.source,
				asOf: figure.as_of
			}
		];
	});
}

export function chartSources(charts) {
	const sources = new Map();
	for (const chart of charts)
		if (chart.source?.name) sources.set(chart.source.name, chart.source.url ?? '');
	return [...sources].map(([name, url]) => ({ name, url }));
}
