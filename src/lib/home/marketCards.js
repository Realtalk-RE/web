import { allMarkets, photoSrc } from '#lib/market/markets.js';
import { growthLabel, monthLabel } from '#lib/market/figures.js';
import { trendCharts } from '#lib/learn/markets/trendCharts.js';
import { card } from './feedCards.js';

const DAY_MS = 86400000;
const PHOTO_WIDTH = 800;
const WIKIMEDIA_WIDTH = 960;
const CITY_STEP = 7;
export const CITIES_A_REQUEST = 5;
export const CITIES_A_DAY = 10;
const PAIRS = [
	[0, 1],
	[2, 3],
	[5, 6]
];
const CHARTS = [
	{ city: 4, figure: 'price' },
	{ city: 7, figure: 'rent' },
	{ city: 8, figure: 'inventory' },
	{ city: 9, figure: 'dom' }
];
const COMPARED = [
	{ id: 'price', label: 'Typical home value' },
	{ id: 'rent', label: 'Typical rent' },
	{ id: 'dom', label: 'Days on market' },
	{ id: 'inventory', label: 'Homes for sale' }
];
const HEADLINE_FIGURES = ['rent', 'price', 'inventory', 'dom'];
const MOST_EMPLOYERS = 4;
const SHOWN_STATUS = ['announced', 'under_construction', 'open'];

const int = (n) => Math.round(n).toLocaleString('en-US');

const HEADLINES = {
	rent: (city, value, move, up) =>
		`Rent in ${city} is ${up ? 'up' : 'down'} ${move}% in a year, to $${int(value)} a month`,
	price: (city, value, move, up) =>
		`The typical ${city} home is worth $${int(value)}, ${up ? 'up' : 'down'} ${move}% in a year`,
	inventory: (city, value, move, up) =>
		`${city} has ${int(value)} homes for sale, ${move}% ${up ? 'more' : 'fewer'} than a year ago`,
	dom: (city, value, move, up) =>
		`Homes in ${city} spend ${int(value)} days on the market, ${up ? 'up' : 'down'} ${move}% in a year`
};

const STATE = /^[A-Z]{2}$/;
const PROVINCES = ['ON', 'QC', 'BC', 'AB', 'MB', 'SK', 'NS', 'NB', 'PE', 'NL', 'YT', 'NT', 'NU'];
const PICTURED = allMarkets.filter(
	(m) => m.photo && STATE.test(m.state) && !PROVINCES.includes(m.state)
);
const byId = new Map(allMarkets.map((m) => [m.id, m]));

export function citiesToday(interests = {}, now = Date.now()) {
	const mine = (interests.cities ?? []).filter((id) => byId.has(id));
	const day = Math.floor(now / DAY_MS);
	const others = PICTURED.map(
		(_, n) => PICTURED[(day * CITIES_A_DAY + n * CITY_STEP) % PICTURED.length].id
	);
	return [...new Set([...mine.slice(0, 2), ...others, ...PICTURED.map((m) => m.id)])].slice(
		0,
		CITIES_A_DAY
	);
}

const picture = (id) => {
	const market = byId.get(id);
	return market?.photo
		? photoSrc(market, PHOTO_WIDTH).replace('/1920px-', `/${WIKIMEDIA_WIDTH}px-`)
		: '';
};
const creditOf = (id) => {
	const photo = byId.get(id)?.photo;
	return photo ? `Photo: ${[photo.credit, photo.license].filter(Boolean).join(', ')}` : '';
};
const pageOf = (id) => {
	const market = byId.get(id);
	return market ? `/markets/${market.code.toLowerCase()}` : '/markets';
};
const placeOf = (market) => `${market.name}, ${market.state}`;
const figureOf = (market, id) => market?.figures?.find((f) => f.id === id);
const chartOf = (market, id) => trendCharts(market?.figures).find((c) => c.id === id);

function sinceStart(values) {
	return values.map((v) => Math.round((v / values[0] - 1) * 1000) / 10);
}

export function chartCard(market, figure) {
	const chart = chartOf(market, figure);
	if (!chart) return null;
	return card('chart', {
		id: `${market.id}-${figure}`,
		title: `${placeOf(market)}: ${chart.title.toLowerCase()}`,
		href: pageOf(market.id),
		chart
	});
}

export function compareCard(a, b) {
	if (!a || !b) return null;
	const rows = COMPARED.flatMap(({ id, label }) => {
		const [one, two] = [chartOf(a, id), chartOf(b, id)];
		if (!one || !two) return [];
		const [x, y] = [one.points.at(-1), two.points.at(-1)];
		const most = Math.max(x, y) || 1;
		return [
			{
				label,
				thisValue: one.value,
				otherValue: two.value,
				thisPercent: Math.round((x / most) * 100),
				otherPercent: Math.round((y / most) * 100)
			}
		];
	});
	if (!rows.length) return null;
	const [one, two] = [chartOf(a, 'rent'), chartOf(b, 'rent')];
	let growth = null;
	if (one && two && one.points.length === two.points.length) {
		const [x, y] = [sinceStart(one.points), sinceStart(two.points)];
		const months = figureOf(a, 'rent').line.months;
		growth = {
			title: `Rent change since ${monthLabel(months[0])}`,
			points: x,
			versus: y,
			min: Math.min(...x, ...y),
			max: Math.max(...x, ...y),
			xTicks: one.xTicks,
			tips: months.map(
				(m, i) =>
					`${monthLabel(m)} · ${a.name} ${growthLabel(x[i])} · ${b.name} ${growthLabel(y[i])}`
			),
			label: `Rent change since ${monthLabel(months[0])}: ${a.name} ${growthLabel(x.at(-1))}, ${b.name} ${growthLabel(y.at(-1))}`
		};
	}
	const sources = new Map(
		COMPARED.map(({ id }) => figureOf(a, id)?.source)
			.filter((s) => s?.name)
			.map((s) => [s.name, s])
	);
	return card('compare', {
		id: `${a.id}-${b.id}`,
		cities: [a, b].map((m) => ({
			name: m.name,
			place: placeOf(m),
			image: picture(m.id),
			credit: creditOf(m.id),
			href: pageOf(m.id)
		})),
		rows,
		growth,
		sources: [...sources.values()],
		asOf: figureOf(a, 'rent')?.as_of ?? '',
		href: `/map/markets/compare?ids=${a.id},${b.id}`
	});
}

export function headlineCard(market, figure) {
	const found = figureOf(market, figure);
	const change = found?.change_1y;
	if (!Number.isFinite(change) || !change || !Number.isFinite(found.value)) return null;
	return card('story', {
		id: `data-${market.id}-${figure}`,
		href: pageOf(market.id),
		headline: HEADLINES[figure](
			placeOf(market),
			found.value,
			Math.abs(change).toFixed(1),
			change > 0
		),
		image: picture(market.id),
		imageAlt: placeOf(market),
		author: found.source.name.split(' ')[0],
		topicLabel: creditOf(market.id),
		time: monthLabel(found.as_of)
	});
}

export function employerCard(project) {
	if (!project?.url || !project.market || !SHOWN_STATUS.includes(project.status)) return null;
	const { market } = project;
	return card('story', {
		id: `jobs-${market.id}-${project.name}`,
		href: project.url,
		headline: project.jobs ? `${project.name}, ${int(project.jobs)} jobs expected` : project.name,
		image: picture(market.id),
		imageAlt: placeOf(market),
		author: new URL(project.url).hostname.replace(/^www\./, ''),
		topicLabel: creditOf(market.id),
		time: monthLabel(project.announced)
	});
}

export function marketCards(cities = [], employers = []) {
	const real = (items) => items.filter(Boolean);
	return {
		compares: real(PAIRS.map(([a, b]) => compareCard(cities[a], cities[b]))),
		charts: real(CHARTS.map(({ city, figure }) => chartCard(cities[city], figure))),
		headlines: real([
			...cities.map((m, n) => headlineCard(m, HEADLINE_FIGURES[n % HEADLINE_FIGURES.length])),
			...real(employers.map(employerCard)).slice(0, MOST_EMPLOYERS)
		])
	};
}
