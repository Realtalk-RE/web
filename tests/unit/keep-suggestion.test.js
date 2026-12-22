import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { calculators, findCalculator } = await import('../../src/lib/calculators/index.js');
const { EXAMPLE_ONLY, keepSuggestion } =
	await import('../../src/lib/calculators/keepSuggestion.js');
const { roundGuess } = await import('../../src/lib/calculators/marketRates.js');

const digits = (text) => String(text ?? '').replace(/[$,]/g, '');
const btcf = findCalculator('better-than-cash-flow');
const stepOf = (key) => btcf.steps.find((s) => s.key === key);

test('Next keeps a gray suggestion, and never invents a price or rent', () => {
	assert.deepEqual(keepSuggestion(btcf, stepOf('sqft'), {}), { value: '1600' });
	assert.deepEqual(keepSuggestion(btcf, stepOf('beds'), {}), { value: '3' });
	assert.deepEqual(keepSuggestion(btcf, stepOf('homeBaths'), {}), { value: '2' });
	assert.deepEqual(keepSuggestion(btcf, stepOf('marketGrowth'), {}), { value: '3.5' });
	assert.deepEqual(keepSuggestion(btcf, stepOf('down'), {}), { skip: true });
	assert.equal(keepSuggestion(btcf, stepOf('down'), { down: '10' }), null);
	for (const key of ['price', 'rate', 'rent', 'expenses'])
		assert.equal(keepSuggestion(btcf, stepOf(key), {}), null, key);
});

test('a skipped rehab counts as $0, and the box says so', () => {
	assert.equal(stepOf('rehab').placeholder, '0');
});

test('what a kept suggestion shows is what the result uses', () => {
	for (const base of calculators) {
		const c = base.stepsFor ? { ...base, steps: base.stepsFor({}) } : base;
		const values = Object.fromEntries(
			c.steps.map((s) => [
				s.key,
				s.options ? (s.default ?? s.options[0]?.value) : s.canSkip ? '' : digits(s.placeholder)
			])
		);
		const before = base.run(values).value;
		for (const step of c.steps) {
			if (EXAMPLE_ONLY[c.id]?.includes(step.key)) continue;
			if (!keepSuggestion(c, step, values)?.skip) continue;
			const guess = step.guess ? roundGuess(step, step.guess(values)) : 0;
			const gray = guess > 0 ? String(guess) : digits(step.placeholder);
			const after = base.run({ ...values, [step.key]: gray }).value;
			const close = Math.max(5, Math.abs(before) * 0.005);
			assert.ok(Math.abs(after - before) <= close, `${c.id} ${step.key}: ${before} vs ${after}`);
		}
	}
});
