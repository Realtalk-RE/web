import test from 'node:test';
import assert from 'node:assert/strict';
import { propertyResult } from '../../src/lib/calculators/propertyResult.js';

const sample = {
	price: '180000',
	rent: '1600',
	down: '25',
	rate: '7',
	term: '30',
	tax: '250',
	ins: '120'
};

test('a property with no price or rent has no result', () => {
	assert.equal(propertyResult(null), null);
	assert.equal(propertyResult({ price: '180000', rent: '' }), null);
	assert.equal(propertyResult({ price: '', rent: '1600' }), null);
});

test('cash invested is the down payment plus closing costs', () => {
	assert.equal(propertyResult(sample).invested, 45000 + 4050);
});

test('monthly cash flow is rent minus mortgage, tax, insurance and set-asides', () => {
	const r = propertyResult(sample);
	const expected = r.rent - r.mortgage - r.tax - r.ins - r.hoa - r.reserves;
	assert.ok(Math.abs(r.cashFlow - expected) < 1e-9);
	assert.ok(Math.abs(r.yearly - expected * 12) < 1e-9);
});

test('cap rate ignores the mortgage and cash on cash divides by the cash invested', () => {
	const r = propertyResult(sample);
	const operating = (r.rent - r.tax - r.ins - r.hoa - r.reserves) * 12;
	assert.ok(Math.abs(r.capRate - (operating / 180000) * 100) < 1e-9);
	assert.ok(Math.abs(r.cashOnCash - (r.yearly / 49050) * 100) < 1e-9);
});

test('blank tax and insurance are estimated and a blank down payment is 25%', () => {
	const r = propertyResult({
		price: '200000',
		rent: '1800',
		down: '',
		rate: '7',
		tax: '',
		ins: ''
	});
	assert.equal(r.invested, 54500);
	assert.equal(r.taxEstimated, true);
	assert.equal(r.insEstimated, true);
});
