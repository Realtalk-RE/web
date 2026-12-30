import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { trendCharts, chartSources } = await import('../../src/lib/learn/markets/trendCharts.js');
const { GROUPS } = await import('../../src/lib/learn/markets/metrics.js');

const months = Array.from({ length: 14 }, (_, i) => `2025-${String(i + 1).padStart(2, '0')}`).map(
	(m, i) => (i < 12 ? m : `2026-${String(i - 11).padStart(2, '0')}`)
);
const realtor = {
	name: 'Realtor.com Economic Research',
	url: 'https://www.realtor.com/research/data/'
};

const figure = (id, values, extra = {}) => ({
	id,
	line: { months, values },
	source: realtor,
	as_of: '2026-02',
	...extra
});

test('home sales volume is the first chart and reads as a count', () => {
	const sales = Array.from({ length: 14 }, (_, i) => 1000 + i * 100);
	const [chart] = trendCharts([figure('price', sales), figure('sales', sales)]);
	assert.equal(chart.id, 'sales');
	assert.equal(chart.title, 'Homes selling a month');
	assert.equal(chart.value, '2,300');
	assert.equal(chart.change, '+109.1%');
	assert.equal(chart.period, 'past year');
	assert.equal(chart.up, true);
	assert.equal(chart.points.length, 14);
	assert.equal(chart.tips.length, 14);
	assert.equal(chart.xTicks.length, 3);
});

test('figures with no line or one point draw no chart', () => {
	assert.deepEqual(trendCharts([{ id: 'sales', line: null }]), []);
	assert.deepEqual(trendCharts([{ id: 'sales', line: { months: ['2026-01'], values: [5] } }]), []);
	assert.deepEqual(trendCharts(undefined), []);
});

test('falling numbers point down and rent shows per month', () => {
	const rent = Array.from({ length: 14 }, (_, i) => 2000 - i * 10);
	const [chart] = trendCharts([figure('rent', rent)]);
	assert.equal(chart.value, '$1,870/mo');
	assert.equal(chart.up, false);
});

test('chart sources are listed once', () => {
	const values = Array.from({ length: 14 }, (_, i) => i + 1);
	const charts = trendCharts([figure('sales', values), figure('inventory', values)]);
	assert.deepEqual(chartSources(charts), [{ name: realtor.name, url: realtor.url }]);
});

test('the metrics list has a homes selling a month row', () => {
	const keys = GROUPS.flatMap((g) => g.metrics.map((m) => m.key));
	assert.ok(keys.includes('pending_listings'));
});

test('the Realtor.com file feeds a sales line from pending listings', async () => {
	const { parseRealtor } = await import('../../src/lib/server/research/trendBuild.js');
	const csv = [
		'month_date_yyyymm,cbsa_code,median_days_on_market,active_listing_count,new_listing_count,pending_listing_count',
		'202601,38060,40,9000,3000,2100',
		'202602,38060,38,9100,3200,2400'
	].join('\n');
	const { sales } = parseRealtor(csv);
	assert.deepEqual(
		[...sales.get('38060')],
		[
			['2026-01', 2100],
			['2026-02', 2400]
		]
	);
});
