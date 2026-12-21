import './support/stubClerk.js';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';

const { PICTURES, clickRate, dailyChart, placementNames, totals } =
	await import('../../src/lib/ads/house.js');

const DAYS = [
	{ day: '2026-12-19', views: 1200, clicks: 12 },
	{ day: '2026-12-20', views: 0, clicks: 0 },
	{ day: '2026-12-21', views: 300, clicks: 3 }
];

test('every finished ad picture can be picked, and every pick has a picture', () => {
	const files = readdirSync(new URL('../../static/ads/', import.meta.url));
	assert.deepEqual(
		PICTURES.map((picture) => picture.id).sort(),
		files.map((file) => `/ads/${file}`).sort()
	);
	assert.ok(PICTURES.every((picture) => picture.label && picture.alt));
});

test('click rate is clicks over views and blank before the first view', () => {
	assert.equal(clickRate(totals(DAYS)), '1%');
	assert.equal(clickRate({ views: 300, clicks: 4 }), '1.3%');
	assert.equal(clickRate({ views: 0, clicks: 0 }), '–');
});

test('the daily chart keeps one point and one tip per day', () => {
	const chart = dailyChart(DAYS);
	assert.deepEqual(chart.views, [1200, 0, 300]);
	assert.deepEqual(chart.clicks, [12, 0, 3]);
	assert.equal(chart.max, 1200);
	assert.equal(chart.tips[0], 'Dec 19 · 1,200 views · 12 clicks');
	assert.deepEqual(chart.xTicks, ['Dec 19', 'Dec 20', 'Dec 21']);
	assert.equal(dailyChart(DAYS.slice(1, 2)).max, 1);
});

test('placements read as names', () => {
	assert.equal(placementNames(['short_term', 'feed']), 'Home feed, Short-term calculator');
});
