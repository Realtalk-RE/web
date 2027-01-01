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
const { makeItWork, pointsFor, returns, standing, workLabel } =
	await import('../../src/lib/calculators/makeItWork.js');
const { dealReturn, meetsGoal } = await import('../../src/lib/calculators/priceSlider.js');
const { makePlan } = await import('../../src/lib/calculators/makeItWorkPlan.js');

const deal = (id, typed) => {
	const calculator = findCalculator(id);
	return {
		calculator,
		values: { ...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])), ...typed }
	};
};
const applied = (values, set) => ({
	...values,
	...Object.fromEntries(Object.entries(set).map(([k, v]) => [k, String(v)]))
});
const rental = { price: '300000', down: '25', rate: '7', rent: '2600' };
const step = (plan, id) => plan.steps.find((s) => s.id === id);
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} should be about ${b}`);

test('a quarter point off the rate costs 1.5 points', () => {
	assert.equal(pointsFor(2), 1.5);
});

test('trying a buydown adds its points to closing costs', () => {
	const { calculator, values } = deal('cash-flow', { ...rental, rent: '3000' });
	const now = returns(calculator, values).cash;
	const answer = makeItWork(calculator, values, { target: now + 0.5 });
	const lever = answer.levers.find((l) => l.key === 'rate');
	const points = pointsFor((7 - lever.value) * 8);
	assert.equal(lever.set.loanClosing, Math.round(225000 * 0.03 + 225000 * points * 0.01));
	assert.ok(returns(calculator, applied(values, lever.set)).cash >= now + 0.49);
});

test('every together answer counts its points on every rental calculator', () => {
	const { calculator, values } = deal('small-multifamily', { ...rental, rent: '1800' });
	const answer = makeItWork(calculator, values, { target: 60 });
	const lever = answer.levers.find((l) => l.key === 'together');
	assert.ok(lever.set.loanClosing > lever.set.price * 0.75 * 0.03);
});

test('the plan uses the seller credit first and the price last', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const plan = makePlan(calculator, values, { target: 8 });
	assert.deepEqual(
		plan.steps.map((s) => s.id),
		['credit', 'buydown', 'price']
	);
	assert.ok(plan.met);
	assert.ok(plan.set.price < 300000);
	near(returns(calculator, applied(values, plan.set)).cash, plan.earns);
	near(plan.start + plan.steps.reduce((sum, s) => sum + (s.gain ?? 0), 0), plan.earns);
});

test('the seller credit goes to the buyer’s cash and raises the return on its own', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const plan = makePlan(calculator, values, { target: 8, off: { price: true, buydown: true } });
	assert.equal(plan.set.rate, undefined);
	assert.equal(plan.set.loanClosing, 225000 * 0.03 - 6000);
	assert.ok(step(plan, 'credit').gain > 0);
	assert.match(step(plan, 'credit').note, /keep \$6,000 more/);
});

test('buying down the rate is its own step, paid for at closing', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const plan = makePlan(calculator, values, { target: 8, off: { price: true } });
	const points = pointsFor((7 - plan.set.rate) * 8);
	assert.ok(step(plan, 'buydown').gain > 0);
	assert.equal(plan.set.loanClosing, Math.round(225000 * (0.03 + points * 0.01) - 6000));
	near(returns(calculator, applied(values, plan.set)).cash, plan.earns);
});

test('forced cash flow adds the extra rent to the plan after a yes', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const typed = { force: { rent: '400' } };
	const off = { price: true, buydown: true };
	assert.equal(step(makePlan(calculator, values, { target: 8, typed, off }), 'force'), undefined);
	const plan = makePlan(calculator, values, { target: 8, typed, off, yes: { force: true } });
	assert.ok(step(plan, 'force').gain > 0);
	assert.equal(plan.set.rent, 3000);
	near(returns(calculator, applied(values, plan.set)).cash, plan.earns);
	const empty = makePlan(calculator, values, { target: 8, yes: { force: true } });
	assert.match(empty.waiting.join(' '), /extra rent/);
});

test('the buydown can be turned on when the goal is already met', () => {
	const { calculator, values } = deal('cash-flow', { ...rental, rent: '4000' });
	const target = 1;
	assert.equal(step(makePlan(calculator, values, { target }), 'buydown').on, false);
	assert.equal(
		step(makePlan(calculator, values, { target, off: { buydown: false } }), 'buydown').on,
		true
	);
});

test('the price drops only as far as the goal needs', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const plan = makePlan(calculator, values, { target: 8 });
	const alone = makeItWork(calculator, values, { target: 8 }).levers.find((l) => l.key === 'price');
	assert.ok(plan.set.price > alone.value);
	const met = makePlan(calculator, values, { target: plan.start + 0.1 });
	assert.equal(step(met, 'price'), undefined);
});

test('income changes count only after a yes and what they cost', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const typed = { adu: { build: '60000', rent: '1,500' }, str: { adr: '260' } };
	assert.equal(step(makePlan(calculator, values, { target: 20, typed }), 'adu'), undefined);
	const plan = makePlan(calculator, values, { target: 20, typed, yes: { adu: true, str: true } });
	assert.ok(step(plan, 'adu').gain > 0);
	assert.ok(step(plan, 'str').gain > 0);
	assert.ok(plan.set.loanClosing > 60000 + 28000);
	near(returns(calculator, applied(values, plan.set)).cash, plan.earns);
});

test('an income change that hurts the return is left out', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const typed = { adu: { build: '400000', rent: '300' } };
	const plan = makePlan(calculator, values, { target: 20, typed, yes: { adu: true } });
	assert.equal(step(plan, 'adu'), undefined);
	assert.match(plan.notes.join(' '), /ADU would lower your return/);
});

test('a yes with no numbers waits for them', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const plan = makePlan(calculator, values, { target: 8, yes: { str: true, adu: true } });
	assert.equal(plan.waiting.length, 2);
	assert.deepEqual(
		plan.steps.map((s) => s.id),
		['credit', 'buydown', 'price']
	);
});

test('any step can be turned off, and a deep price cut is called a long shot', () => {
	const { calculator, values } = deal('cash-flow', { ...rental, rent: '1900' });
	const plan = makePlan(calculator, values, { target: 8 });
	assert.ok(step(plan, 'price').longShot);
	const held = makePlan(calculator, values, { target: 8, off: { price: true } });
	assert.equal(held.set.price, undefined);
	assert.equal(held.met, false);
	const bare = makePlan(calculator, values, {
		target: 8,
		off: { credit: true, buydown: true, price: true }
	});
	assert.deepEqual(bare.set, {});
	near(bare.earns, bare.start);
});

const brrrr = { price: '200000', rehab: '50000', arv: '320000', rent: '2900' };

test('every BRRRR change reaches the goal it promises', () => {
	const { calculator, values } = deal('brrrr', brrrr);
	const now = standing(calculator, values).cash;
	for (const [kind, target, keys] of [
		['cash', now + 0.1, ['price', 'rehab', 'refiRate', 'rent']],
		['back', 0, ['price', 'rehab']]
	]) {
		const { levers } = makeItWork(calculator, values, { kind, target });
		assert.deepEqual(
			levers.map((l) => l.key),
			keys
		);
		for (const lever of levers) {
			const next = applied(values, lever.set ?? { [lever.key]: lever.value });
			assert.ok(standing(calculator, next)[kind] >= target, `${kind} ${lever.key}`);
		}
	}
});

test('a BRRRR goal out of reach shows the closest it gets', () => {
	const { calculator, values } = deal('brrrr', brrrr);
	const [lever] = makeItWork(calculator, values, { kind: 'back', target: 400000 }).levers;
	assert.equal(lever.label, 'The closest we can get');
	assert.ok(lever.set.rehab < 50000 && lever.set.price < 200000);
});

test('the price bar measures the same return as Make it work', () => {
	for (const [id, typed] of [
		['cash-flow', rental],
		['small-multifamily', rental],
		['brrrr', brrrr]
	]) {
		const { calculator, values } = deal(id, typed);
		near(dealReturn(calculator, values).value, standing(calculator, values).cash);
	}
});

test('a price is judged only once there is a goal', () => {
	const { calculator, values } = deal('cash-flow', rental);
	const now = returns(calculator, values).cash;
	assert.ok(meetsGoal(calculator, values, null));
	assert.ok(meetsGoal(calculator, values, now));
	assert.ok(!meetsGoal(calculator, values, now + 1));
});

test('The button says Make it better once the deal cash flows, and Make it work until then', () => {
	assert.equal(workLabel(-12.2, false), 'Make it work!');
	assert.equal(workLabel(0, true), 'Make it work!');
	assert.equal(workLabel(0.4, false), 'Make it better!');
	assert.equal(workLabel(9, true), 'Make it better!');
	assert.equal(workLabel(null, false), 'Make it work!');
	assert.equal(workLabel(undefined, true), 'Make it better!');
});
