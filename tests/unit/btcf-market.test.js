import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { findCalculator } = await import('../../src/lib/calculators/index.js');
const { yearlyRate, ratesFrom, placeQueries } =
	await import('../../src/lib/calculators/marketRates.js');

const btcf = findCalculator('better-than-cash-flow');
const base = { price: '300000', rent: '2400', expenses: '700', rate: '7', down: '25' };
const guess = (key, values) => btcf.steps.find((s) => s.key === key).guess(values);

test('market rates come from the long-run Zillow lines, then the short ones', () => {
	assert.equal(yearlyRate('+2.8% a year since 2000'), 2.8);
	assert.equal(yearlyRate('−1.2% a year since 2015'), -1.2);
	assert.deepEqual(
		ratesFrom({
			home_value_history: '+4.1% a year since 2000',
			rent_history: '+4.3% a year since 2015'
		}),
		{ app: 4.1, rent: 4.3 }
	);
	assert.deepEqual(ratesFrom({ price_growth_10y: 6.2, rent_growth_1y: 1.6 }), {
		app: 6.2,
		rent: 1.6
	});
	assert.deepEqual(ratesFrom({}), { app: null, rent: null });
});

test('an address gives its ZIP, then its city and state, to look up', () => {
	assert.deepEqual(placeQueries('123 Main St, Memphis, TN 38103'), ['38103', 'Memphis, TN']);
	assert.deepEqual(placeQueries('123 Main St, Memphis TN 38103'), ['38103', 'Memphis, TN']);
	assert.deepEqual(placeQueries(''), []);
});

test('growth suggestions use the market when known, else the national average', () => {
	assert.equal(guess('marketGrowth', base), 3.5);
	assert.equal(guess('marketGrowth', { ...base, marketApp: 4.14 }), 4.1);
	assert.equal(guess('rentGrowth', { ...base, marketRent: 2.8 }), 2.8);
	assert.equal(guess('rentGrowth', base), 3.5);
});

test('a suggestion counts only once it is kept', () => {
	const blank = btcf.figures({ ...base, marketApp: 6, marketRent: 6 });
	const kept = btcf.figures({ ...base, marketGrowth: '6', rentGrowth: '6' });
	assert.equal(blank.appRate, 3.5);
	assert.equal(blank.rentRate, 3.5);
	assert.equal(kept.appRate, 6);
	assert.equal(kept.rentRate, 6);
	assert.ok(kept.pillars.rentGrowth > blank.pillars.rentGrowth);
});

test('rents and values grow at the greater of the market or the national average', () => {
	const slow = btcf.figures({ ...base, marketGrowth: '1', rentGrowth: '1' });
	assert.equal(slow.appRate, 3.5);
	assert.equal(slow.rentRate, 3.5);
});

test('tax savings follow the bracket, 24% when blank', () => {
	const blank = btcf.figures(base);
	const high = btcf.figures({ ...base, taxBracket: '37' });
	assert.ok(blank.bracketEstimated);
	assert.equal(
		Math.round((high.pillars.tax / blank.pillars.tax) * 100) / 100,
		Math.round((37 / 24) * 100) / 100
	);
	assert.match(btcf.run(base).note, /24% tax bracket/);
});

test('PMI comes out of cash flow until the loan falls to 80% of the price', () => {
	const low = { ...base, down: '10', hold: '10' };
	const none = btcf.figures({ ...low, pmi: '0' });
	const typed = btcf.figures({ ...low, pmi: '100' });
	const gap = none.pillars.cashFlow - typed.pillars.cashFlow;
	assert.equal(Math.round(gap), 100 * 12 * 9);
	assert.equal(Math.round(none.total - typed.total), Math.round(gap));
	assert.ok(typed.yearly < none.yearly);
	assert.ok(btcf.figures(low).total < none.total);
});

test('with 20% or more down there is no PMI', () => {
	for (const down of ['20', '25'])
		assert.equal(
			btcf.figures({ ...base, down }).total,
			btcf.figures({ ...base, down, pmi: '0' }).total
		);
});
