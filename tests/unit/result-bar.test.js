import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { calculators } = await import('../../src/lib/calculators/index.js');
const { showsResultBar } = await import('../../src/lib/calculators/resultBar.js');

test('only a profit, a loss or a rate gets the bar that says a deal makes or loses money', () => {
	assert.deepEqual(
		calculators.map((c) => c.id).filter((id) => !showsResultBar(id)),
		[
			'brrrr',
			'house-hack',
			'max-offer',
			'rent-vs-buy',
			'afford',
			'refinance',
			'sell-or-keep',
			'rehab',
			'brrrr-scale',
			'home-cost',
			'taxes',
			'freedom-number',
			'when-can-i-buy'
		]
	);
});
