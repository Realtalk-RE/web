import test from 'node:test';
import assert from 'node:assert/strict';
import { cashFlow, cashFlowRows } from '../../src/lib/components/Calculator/cashFlow.js';

const deal = {
	price: '300000',
	down: '25',
	rate: '7',
	term: '30',
	rent: '2500',
	tax: '200',
	ins: '100'
};

test('blank expense boxes keep the old 15% of rent for repairs and vacancy', () => {
	const r = cashFlow(deal);
	assert.equal(r.reserves, 2500 * 0.15);
	assert.equal(r.hoa, 0);
	assert.equal(r.management, 0);
	assert.equal(r.cashFlow, 2500 - r.mortgage - 200 - 100 - 375);
});

test('HOA dues come straight off cash flow', () => {
	const before = cashFlow(deal).cashFlow;
	const after = cashFlow({ ...deal, hoa: '200' }).cashFlow;
	assert.equal(Math.round(before - after), 200);
});

test('each set-aside is its own share of rent', () => {
	const r = cashFlow({ ...deal, vacancy: '8', maintenance: '10', capex: '0', management: '9' });
	assert.equal(r.vacancy, 200);
	assert.equal(r.maintenance, 250);
	assert.equal(r.capex, 0);
	assert.equal(r.management, 225);
	assert.equal(r.reserves, 675);
});

test('the breakdown lists HOA and management only when you pay them', () => {
	const plain = cashFlowRows(cashFlow(deal)).map((row) => row.label);
	assert.ok(!plain.includes('HOA'));
	assert.ok(!plain.includes('Property management'));
	assert.ok(plain.includes('Vacancy'));
	const full = cashFlowRows(cashFlow({ ...deal, hoa: '50', management: '9' })).map(
		(row) => row.label
	);
	assert.ok(full.includes('HOA'));
	assert.ok(full.includes('Property management'));
});
