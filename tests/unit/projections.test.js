import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { compareStrategies } = await import('../../src/routes/analyze/projections.js');
const { findCalculator } = await import('../../src/lib/calculators/index.js');

const history = JSON.parse(
	readFileSync(new URL('../../static/data/market-history.json', import.meta.url))
);
const flat = {
	...history,
	appreciation: history.years.map(() => 0),
	rentGrowth: history.years.map(() => 0),
	inflation: history.years.map(() => 0)
};
const values = {
	price: '300000',
	down: '25',
	rate: '6.75',
	term: '30',
	rent: '2450',
	rehab: '30000',
	arv: '420000'
};
const find = (list, id) => list.find((series) => series.id === id);

test('with flat markets the first year moves by a year of cash flow plus loan paydown', () => {
	const { points } = find(compareStrategies({ values, history: flat, years: 5 }), 'cash-flow');
	const yearly = findCalculator('cash-flow').run(values).value * 12;
	const paydown = points[1] - points[0] - yearly;
	assert.ok(paydown > 2300 && paydown < 2500, String(paydown));
	assert.equal(Math.round(points[0]), -6750);
});

test('the flip line ends at the profit the flip calculator shows', () => {
	const { points } = find(compareStrategies({ values, history, years: 10 }), 'flip');
	assert.equal(points.at(-1), findCalculator('flip').run(values).value);
});

test('each line stays inside its shaded range', () => {
	for (const series of compareStrategies({ values, history, years: 10 }))
		series.points.forEach((point, year) => {
			assert.ok(point >= series.low[year] && point <= series.high[year], series.id);
		});
});
