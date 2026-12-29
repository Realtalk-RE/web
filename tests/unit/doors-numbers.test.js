import test from 'node:test';
import assert from 'node:assert/strict';
import { costsOf, debtOf, equityOf, returnsOf, totalsFor } from '../../src/lib/doors/numbers.js';
import {
	basicsFrom,
	blankDraft,
	detailsFrom,
	draftFrom,
	houseFrom,
	houseFromProperty
} from '../../src/lib/doors/record.js';
import { suggestBalance, suggestPayment, suggestTax } from '../../src/lib/doors/suggest.js';
import { validateDraft } from '../../src/lib/portfolio/validate.js';

const mesa = {
	...blankDraft(),
	address: '12 Sample St',
	city: 'Mesa, AZ 85201',
	value: '395000',
	paid: '310000',
	boughtOn: '06/2021',
	down: '62000',
	rehab: '18000',
	misc: '6000',
	credit: '4000',
	rent: '2400',
	tax: '1560',
	insurance: '1380',
	repairs: '5',
	vacancy: '5',
	hoa: '35',
	hasLoan: 'yes',
	loans: [
		{
			kind: '',
			type: '30-yr fixed',
			servicer: 'Example Bank',
			rate: '3.25',
			balance: '240000',
			payment: '1450',
			escrow: 'no'
		}
	],
	managedBy: 'me'
};

const asProperty = (house, id = 'a') => {
	const basics = basicsFrom(house);
	const numbers = Object.fromEntries(
		Object.entries(basics).map(([key, value]) => [
			key,
			['name', 'address', 'city', 'market', 'type', 'purchased_on'].includes(key)
				? value
				: Number(value)
		])
	);
	return { id, ...numbers };
};

test('cash flow is rent minus every cost', () => {
	const costs = costsOf(houseFrom(mesa));
	assert.equal(costs.total, 1450 + 130 + 115 + 120 + 120 + 35);
	assert.equal(costs.cashFlow, 430);
});

test('taxes and insurance inside the loan payment are only counted once', () => {
	const escrowed = houseFrom({ ...mesa, loans: [{ ...mesa.loans[0], escrow: 'yes' }] });
	assert.equal(costsOf(escrowed).total, 1450 + 120 + 120 + 35);
});

test('return on initial investment counts down payment, rehab and misc, minus the credit', () => {
	const returns = returnsOf(houseFrom(mesa));
	assert.equal(returns.put, 82000);
	assert.equal(returns.equity, 155000);
	assert.equal(returns.onInvestment.toFixed(4), ((430 * 12) / 82000).toFixed(4));
	assert.equal(returns.onEquity.toFixed(4), ((430 * 12) / 155000).toFixed(4));
});

test('missing numbers stay unknown instead of counting as zero', () => {
	const noLoanAnswer = houseFrom({ ...mesa, hasLoan: '', loans: [] });
	assert.equal(debtOf(noLoanAnswer), null);
	assert.equal(equityOf(noLoanAnswer), null);
	assert.equal(costsOf(noLoanAnswer).cashFlow, null);
	const totals = totalsFor([houseFrom(mesa), noLoanAnswer]);
	assert.equal(totals.noEquity, 1);
	assert.equal(totals.noCashFlow, 1);
	assert.equal(totals.equity, 155000);
	assert.equal(totals.cashFlow, 430);
});

test('a house turns into the fields the account already saves, and they pass its checks', () => {
	const basics = basicsFrom(houseFrom(mesa), [{ name: 'Mesa', code: 'PHX' }]);
	assert.equal(basics.city, 'Mesa, AZ');
	assert.equal(basics.market, 'PHX');
	assert.equal(basics.monthly_mortgage, '1450');
	assert.equal(basics.monthly_expenses, '520');
	assert.equal(basics.purchased_on, '2021-06-01');
	assert.deepEqual(validateDraft(basics), {});
});

test('a saved house comes back with every detail', () => {
	const house = houseFrom(mesa);
	const back = houseFromProperty(asProperty(house), detailsFrom(house));
	assert.deepEqual(draftFrom(back), draftFrom({ ...house, managerEnds: '' }));
});

test('a house saved before details existed still shows its cash flow', () => {
	const back = houseFromProperty({ ...asProperty(houseFrom(mesa)), name: 'Mesa ranch' });
	assert.equal(costsOf(back).cashFlow, 430);
	assert.equal(back.loans.length, 1);
	assert.equal(back.costs.other, 520);
});

test('details that no longer match the saved numbers give way to them', () => {
	const house = houseFrom(mesa);
	const back = houseFromProperty({ ...asProperty(house), monthly_rent: 2600 }, detailsFrom(house));
	assert.equal(back.rent, 2600);
	assert.equal(back.put.down, 62000);
});

test('suggestions come only from answers that support them', () => {
	assert.equal(suggestTax(mesa), Math.round(395000 * 0.0048));
	assert.equal(suggestTax({ ...mesa, city: 'Mesa' }), null);
	const loan = mesa.loans[0];
	assert.equal(suggestPayment(mesa, loan), 1079);
	const balance = suggestBalance(mesa, loan, new Date(2026, 11, 28));
	assert.ok(balance > 215000 && balance < 225000);
	assert.equal(suggestPayment({ ...mesa, down: '' }, loan), null);
});
