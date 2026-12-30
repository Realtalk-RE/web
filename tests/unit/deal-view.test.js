import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { factsOf, nextDateOf, payoffLine, payoffOf, stepFactsOf, streetOf, subOf, trackOf } =
	await import('../../src/lib/vault/dealView.js');

const { CHECKLISTS } = await import('../../src/lib/vault/deals.js');

const NOW = new Date(2026, 11, 30, 9);
const deal = (more = {}) => ({
	id: 'property:212',
	kind: 'property',
	address: '212 Cherry Street, Cleveland, OH 44102',
	title: '212 Cherry Street, Cleveland, OH 44102',
	sub: '',
	stage: 'analyze',
	numbers: { price: '175000' },
	checks: {},
	checkedAt: {},
	subs: [],
	records: {},
	...more
});
const calc = (id, values) => ({ id, values });

test('a deal shows its street, then its city and strategy', () => {
	const brrrr = deal({ calc: calc('brrrr', {}) });
	assert.equal(streetOf(brrrr), '212 Cherry Street');
	assert.equal(subOf(brrrr), 'Cleveland · BRRRR');
});

test('a rental shows money each month and a flip shows the total', () => {
	const rental = { price: '210000', rent: '2100', down: '25', rate: '7' };
	const kept = payoffOf(deal({ calc: calc('cash-flow', rental) }));
	assert.equal(kept.label, 'You’d keep a month');
	assert.ok(kept.up);
	const lost = payoffOf(deal({ calc: calc('cash-flow', { ...rental, rent: '900' }) }));
	assert.equal(lost.label, 'You’d lose a month');
	assert.ok(!lost.up);
	const flip = payoffOf(
		deal({ calc: calc('flip', { price: '185000', rehab: '35000', arv: '290000' }) })
	);
	assert.equal(flip.label, 'You’d make in total');
});

test('a BRRRR with no rent keeps its own result instead of a made-up loss', () => {
	const values = { price: '175000', rehab: '35000', arv: '270000' };
	const result = payoffOf(
		deal({ calc: calc('brrrr', values), valueLabel: 'Cash left in the deal', value: '$30,713' })
	);
	assert.deepEqual(result, { label: 'Cash left in the deal', value: '$30,713' });
});

test('a board card says the payoff in one line, green only when it makes money', () => {
	const keeps = payoffLine(deal({ calc: calc('cash-flow', { price: '100000', rent: '3000' }) }));
	assert.match(keeps.text, /^You’d keep \$[\d,]+ a month$/);
	assert.equal(keeps.up, true);
	const loses = payoffLine(deal({ calc: calc('cash-flow', { price: '900000', rent: '900' }) }));
	assert.match(loses.text, /^You’d lose \$[\d,]+ a month$/);
	assert.equal(loses.up, false);
	assert.equal(payoffLine(deal()).text, '');
});

test('a deal with nothing filled in says so', () => {
	assert.deepEqual(
		factsOf(deal({ numbers: {} }), [], NOW).map((fact) => fact.value),
		['Not set', 'Not run yet', 'None yet']
	);
});

test('the next date is the soonest one that has not passed', () => {
	const records = { inspection: { date: '2026-12-20' }, walkthrough: { date: '2027-01-12' } };
	assert.equal(nextDateOf(deal({ records }), [], NOW).value, 'Closing Jan 12');
	const reminders = [{ title: 'Contractor bid', at: new Date(2026, 11, 30, 15).toISOString() }];
	assert.equal(nextDateOf(deal({ records }), reminders, NOW).value, 'Contractor bid today');
});

test('the track dates finished steps and marks where the deal is', () => {
	const moving = deal({
		checks: { numbers: true },
		checkedAt: { numbers: new Date(2026, 11, 27).toISOString() }
	});
	const track = trackOf(moving, 'analyze');
	assert.equal(track.summary, 'Step 2 of 4 in Analyze');
	assert.deepEqual(
		track.steps.map((step) => step.status),
		['Done Dec 27', 'You’re here', 'Not started', 'Not started']
	);
	assert.equal(track.next.id, 'repairs');
	assert.ok(trackOf(moving, 'offer').steps.every((step) => step.status === 'Not started'));
});

test('every step says what is known about this deal and what is still missing', () => {
	const known = deal({
		numbers: { price: '175000', down: '25' },
		records: { appraisal: { amount: '180000' }, agent: { name: 'Sam', email: 'sam@example.com' } }
	});
	assert.deepEqual(stepFactsOf(known, 'appraisal'), [
		{ label: 'Appraised value', value: '$180,000' },
		{ label: 'Asking price', value: '$175,000' },
		{ label: 'Difference', value: '$5,000 over price' }
	]);
	const agent = stepFactsOf(known, 'agent');
	assert.equal(agent[1].value, 'Not added');
	assert.equal(agent[2].href, 'mailto:sam%40example.com');
	for (const id of Object.values(CHECKLISTS).flat())
		assert.ok(stepFactsOf(known, id).length, `${id} has no facts`);
});
