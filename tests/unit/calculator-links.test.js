import test from 'node:test';
import assert from 'node:assert/strict';
import { calculators, findCalculator } from '../../src/lib/calculators/index.js';
import {
	CASH_FLOW_METHODS,
	FOLDED_INTO_CASH_FLOW,
	cashFlowHref
} from '../../src/routes/analyze/cashFlowHref.js';

test('every calculator in the rail opens a calculator that exists', () => {
	for (const calculator of calculators) {
		assert.equal(findCalculator(calculator.id), calculator, calculator.id);
	}
});

test('folded calculators open their own method inside cash flow', () => {
	assert.equal(cashFlowHref('brrrr'), '/analyze/cash-flow?method=brrrr');
	assert.equal(cashFlowHref('dscr'), '/analyze/cash-flow?method=dscr');
	assert.equal(cashFlowHref('house-hack'), '/analyze/cash-flow?method=house-hack');
	assert.equal(cashFlowHref('flip'), '/analyze/cash-flow?method=flip');
	assert.equal(cashFlowHref('cap-rate'), '/analyze/cash-flow');
});

test('a folded link keeps the deal numbers it was given', () => {
	assert.equal(
		cashFlowHref('flip', '?price=200000&rent=1800'),
		'/analyze/cash-flow?price=200000&rent=1800&method=flip'
	);
});

test('every cash flow method is a folded calculator', () => {
	for (const id of CASH_FLOW_METHODS) assert.ok(FOLDED_INTO_CASH_FLOW.has(id), id);
});
