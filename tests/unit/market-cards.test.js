import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './support/stubClerk.js';

const { CITIES_A_DAY, citiesToday, employerCard, headlineCard, marketCards } =
	await import('../../src/lib/home/marketCards.js');
const { mockPost, mockPosts, sampleArrival } = await import('../../src/lib/forums/mockFeed.js');

const { markets: trends } = JSON.parse(
	readFileSync(new URL('../../src/lib/server/research/trends.json', import.meta.url), 'utf8')
);
const DAY_MS = 86400000;
const NOW = Date.parse('2026-12-30T12:00:00Z');
const months = Array.from({ length: 13 }, (_, i) =>
	new Date(Date.UTC(2025, 9 + i, 1)).toISOString().slice(0, 7)
);
const figure = (id, from, to) => ({
	id,
	value: to,
	change_1y: Math.round((to / from - 1) * 1000) / 10,
	line: { months, values: months.map((_, i) => from + ((to - from) * i) / 12) },
	source: { name: `${id} source`, url: 'https://example.com' },
	as_of: '2026-10'
});
const city = (id, name, rent) => ({
	id,
	name,
	state: 'OH',
	figures: [
		figure('price', 200000, 210000),
		figure('rent', 1000, rent),
		figure('dom', 50, 40),
		figure('inventory', 900, 1000)
	]
});

test('ten cities a day, the member’s first, and different ones tomorrow', () => {
	const today = citiesToday({ cities: ['cleveland-oh'] }, NOW);
	assert.equal(today[0], 'cleveland-oh');
	assert.equal(new Set(today).size, CITIES_A_DAY);
	assert.notDeepEqual(citiesToday({}, NOW), citiesToday({}, NOW + DAY_MS));
});

test('most of a day’s cities have real lines to chart', () => {
	for (let day = 0; day < 30; day += 1) {
		const found = citiesToday({}, NOW + day * DAY_MS).filter((id) => trends[id]);
		assert.ok(found.length >= CITIES_A_DAY - 2, `day ${day}: ${found.length}`);
	}
});

test('headlines say what the numbers say', () => {
	const up = headlineCard(city('a', 'Akron', 1100), 'rent');
	assert.equal(up.data.headline, 'Rent in Akron, OH is up 10.0% in a year, to $1,100 a month');
	assert.equal(up.data.author, 'rent');
	const down = headlineCard(city('a', 'Akron', 900), 'rent');
	assert.match(down.data.headline, /down 10\.0%/);
	assert.equal(headlineCard(city('a', 'Akron', 1000), 'rent'), null);
	assert.equal(headlineCard(undefined, 'rent'), null);
});

test('comparisons share one scale and charts need their city', () => {
	const cities = Array.from({ length: 10 }, (_, n) => city(`c${n}`, `City ${n}`, 1100 + n * 100));
	const { compares, charts, headlines } = marketCards(cities);
	assert.deepEqual([compares.length, charts.length, headlines.length], [3, 4, 10]);
	const { growth, rows } = compares[0].data;
	assert.deepEqual([growth.min, growth.max], [0, 20]);
	assert.equal(rows.length, 4);
	assert.deepEqual(marketCards([]), { compares: [], charts: [], headlines: [] });
});

test('job news links to its source and skips cancelled projects', () => {
	const project = {
		name: 'Acme: New plant',
		url: 'https://www.example.com/news',
		jobs: 1200,
		status: 'announced',
		announced: '2026-11',
		market: { id: 'x', name: 'Akron', state: 'OH' }
	};
	assert.equal(employerCard(project).data.author, 'example.com');
	assert.equal(employerCard({ ...project, status: 'cancelled' }), null);
});

test('sample posts keep their ids and new ones appear as time passes', () => {
	const later = NOW + 3 * 3600000;
	assert.equal(
		mockPost(0, NOW).id,
		mockPosts(5, later).find((p) => p.id === mockPost(0, NOW).id).id
	);
	assert.notEqual(mockPost(0, NOW).id, mockPost(0, later).id);
	const arrival = sampleArrival(1, NOW);
	assert.equal(Date.parse(arrival.createdAt), NOW);
	assert.equal(arrival.likes + arrival.comments + arrival.reposts, 0);
	assert.ok(arrival.mock);
});
