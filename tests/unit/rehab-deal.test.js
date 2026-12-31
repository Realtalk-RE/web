import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const store = new Map();
globalThis.localStorage = {
	getItem: (k) => store.get(k) ?? null,
	setItem: (k, v) => store.set(k, String(v)),
	removeItem: (k) => store.delete(k)
};
beforeEach(() => store.clear());

const { findCalculator } = await import('../../src/lib/calculators/index.js');
const { saveProperty } = await import('../../src/lib/calculators/savedProperties.js');
const { listDeals } = await import('../../src/lib/vault/deals.js');
const { saveRehab } = await import('../../src/lib/vault/rehabDeal.js');
const { nextStep, rehabStepHref, stepsFor } = await import('../../src/lib/vault/steps.js');
const { recordFields } = await import('../../src/lib/vault/records.js');

const rehab = findCalculator('rehab');
const values = { sections: 'kitchen,roof', level: 'moderate', sqft: '1500', changes: 'roof:off' };
const budget = String(Math.round(rehab.figures(values).total));
const HOME = '9 Oak St, Mesa, AZ 85201';
const at = (href) => new URL(href, 'https://x.test');

test('a new estimate becomes a named card in Analyze that still needs its numbers run', () => {
	const { deal, kept } = saveRehab(rehab, values, { address: HOME });
	assert.equal(kept, false);
	assert.equal(deal.stage, 'analyze');
	assert.equal(deal.title, HOME);
	assert.equal(deal.records.repairs.amount, budget);
	assert.equal(nextStep(deal, 'analyze').id, 'numbers');
	assert.equal(at(stepsFor(deal, 'analyze')[0].actions[0].href).pathname, '/analyze/cash-flow');
	assert.equal(at(rehabStepHref(deal)).searchParams.get('changes'), 'roof:off');
});

test('changing the estimate updates the same card', () => {
	const first = saveRehab(rehab, values);
	const again = saveRehab(rehab, { ...values, changes: '' }, { dealId: first.deal.id });
	assert.equal(again.deal.id, first.deal.id);
	assert.equal(listDeals().length, 1);
	assert.ok(Number(again.deal.records.repairs.amount) > Number(budget));
});

test('a home already in the funnel keeps its own numbers', () => {
	saveProperty({ address: HOME, price: '300000', rent: '2100' });
	const [before] = listDeals();
	const { deal, kept } = saveRehab(rehab, values, { address: HOME.toLowerCase() });
	assert.equal(kept, true);
	assert.equal(listDeals().length, 1);
	assert.equal(deal.id, before.id);
	assert.deepEqual(deal.numbers, before.numbers);
	assert.equal(deal.href, before.href);
	assert.equal(deal.stage, 'analyze');
	const [estimate] = recordFields('repairs', deal.records.repairs);
	assert.equal(estimate.label, 'Rehab estimate');
	assert.match(estimate.value, /^\$[\d,]+$/);
});
