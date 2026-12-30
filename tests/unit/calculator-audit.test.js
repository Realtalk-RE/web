import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { findCalculator } = await import('#lib/calculators/index.js');
const { stateFrom, taxGuess } = await import('#lib/calculators/costs.js');
const { loanFor } = await import('#lib/calculators/loan.js');
const { returns } = await import('#lib/calculators/makeItWork.js');
const { withOptions } = await import('#lib/calculators/options.js');
const { propertyResult } = await import('#lib/calculators/propertyResult.js');
const { evaluateDeal } = await import('../../src/routes/analyze/fixNumbers.js');
const { rentalPick, verdictBanner } = await import('../../src/routes/analyze/chartModel.js');
const { profitView } = await import('../../src/routes/analyze/profitModel.js');

const valuesFor = (id, typed) => ({
	...Object.fromEntries(findCalculator(id).steps.map((s) => [s.key, s.default ?? ''])),
	...typed
});
const near = (a, b, within = 0.01) =>
	assert.ok(Math.abs(a - b) <= within, `${a} is not within ${within} of ${b}`);
const payment = (loan, rate, years = 30) => {
	const r = rate / 1200;
	return r ? (loan * r) / (1 - (1 + r) ** (-years * 12)) : loan / (years * 12);
};
const cashReturn = (calculator, values) =>
	calculator.receipt(values).ratios.find((r) => /^cash.on.cash/i.test(r.label)).value;

const hack = { price: '520000', rate: '6.75', rent: '2800', tax: '300', ins: '200' };

test('house hack adds PMI to what living there costs', () => {
	const calculator = findCalculator('house-hack');
	const values = valuesFor('house-hack', { ...hack, down: '3.5' });
	const loan = 520000 * 0.965;
	const expected = 2800 * 0.85 - payment(loan, 6.75) - 500 - (loan * 0.007) / 12;
	const summary = calculator.run(values);
	near(summary.value, expected);
	near(summary.value, -1667, 1);
	assert.equal(summary.up, false);
	assert.equal(summary.label, 'What living there costs you');
	near(calculator.receipt(values).yearly / 12, expected);
	const view = profitView({ id: 'house-hack', summary, loan: loanFor(calculator, values) });
	assert.equal(view.label, 'What living there costs you');
	assert.match(verdictBanner('house-hack', summary, summary.up).headline, /costs you \$1,667/);
	assert.match(calculator.plain(values), /costs you about \$1,667/);
});

test('house hack changes its words when PMI turns a gain into a cost', () => {
	const calculator = findCalculator('house-hack');
	const values = valuesFor('house-hack', { ...hack, down: '5', rent: '4500' });
	const free = calculator.run({ ...values, pmi: '0' });
	assert.equal(free.label, 'You live there free, plus');
	const costly = calculator.run({ ...values, pmi: String(Math.ceil(free.value) + 50) });
	assert.equal(costly.label, 'What living there costs you');
	assert.ok(costly.value < 0 && !costly.up);
	const receipt = calculator.receipt({ ...values, pmi: String(Math.ceil(free.value) + 50) });
	assert.equal(receipt.totalNote, 'per month, to live there');
});

test('a typed 0 is used, not swapped for the usual number', () => {
	const cash = valuesFor('cash-flow', {
		price: '300000',
		down: '20',
		rate: '0',
		rent: '2000',
		tax: '0',
		ins: '0'
	});
	near(findCalculator('cash-flow').run(cash).value, 1700 - 240000 / 360);
	near(evaluateDeal(cash).r.cashFlow, 1700 - 240000 / 360);

	const flip = valuesFor('flip', { price: '200000', rehab: '40000', arv: '320000' });
	const flipped = findCalculator('flip').figures({ ...flip, flipDown: '0', flipRate: '0' });
	assert.equal(flipped.loan, 200000);
	assert.equal(flipped.interest, 0);
	const brrrr = findCalculator('brrrr').figures({ ...flip, flipDown: '0', flipRate: '0' });
	assert.equal(brrrr.purchaseLoan, 200000);
	assert.equal(brrrr.interest, 0);

	const dscr = findCalculator('dscr').figures(valuesFor('dscr', { ...cash, down: '0' }));
	near(dscr.mortgage, 300000 / 360);
	const refi = { value: '400000', balance: '200000', currentRate: '7', rate: '0' };
	near(findCalculator('refinance').figures(valuesFor('refinance', refi)).newPayment, 204000 / 360);
});

for (const typed of [
	{},
	{ down: '10' },
	{ down: '3.5', taxState: 'TX' },
	{ down: '10', tax: '250', ins: '140' },
	{ down: '10', term: '15', rate: '6' },
	{ down: '100' }
])
	test(`max offer: Cash flow at that price makes the target, ${JSON.stringify(typed)}`, () => {
		const shared = { rent: '2600', down: '25', rate: '7', ...typed };
		const offer = findCalculator('max-offer').run(
			valuesFor('max-offer', { ...shared, target: '200' })
		);
		assert.ok(offer.value > 0);
		const back = findCalculator('cash-flow').run(
			valuesFor('cash-flow', { ...shared, price: String(offer.value) })
		);
		near(back.value, 200, 1.5);
	});

test('max offer counts the closing costs you type in its return', () => {
	const calculator = findCalculator('max-offer');
	const values = valuesFor('max-offer', { rent: '2600', target: '200', loanClosing: '12000' });
	const f = calculator.figures(values);
	near(f.cash, f.price * 0.25 + 12000);
	near(cashReturn(calculator, values), (2400 / f.cash) * 100);
});

test('commercial and rent vs buy use the closing costs box', () => {
	const commercial = findCalculator('commercial');
	const building = valuesFor('commercial', { price: '2500000', rent: '28000' });
	near(commercial.figures(building).cashIn, 625000 + 56250);
	near(commercial.figures({ ...building, loanClosing: '10000' }).cashIn, 635000);
	const buy = findCalculator('rent-vs-buy');
	const home = valuesFor('rent-vs-buy', {
		currentRent: '2400',
		price: '425000',
		down: '10',
		rate: '6.75',
		tax: '300',
		ins: '150'
	});
	near(buy.figures(home).upfront, 42500 + 11475);
	near(buy.figures({ ...home, loanClosing: '0' }).upfront, 42500);
});

test('rent vs buy charges PMI until the loan reaches 80% of the price', () => {
	const calculator = findCalculator('rent-vs-buy');
	const typed = {
		currentRent: '2400',
		price: '425000',
		down: '10',
		rate: '6.75',
		tax: '300',
		ins: '150',
		years: '20'
	};
	const extra = (term) => {
		const values = valuesFor('rent-vs-buy', { ...typed, term });
		return (
			calculator.figures({ ...values, pmi: '100' }).owning -
			calculator.figures({ ...values, pmi: '0' }).owning
		);
	};
	near(extra('30'), 9 * 1200);
	near(extra('15'), 3 * 1200);
	const values = valuesFor('rent-vs-buy', typed);
	const row = calculator.run(values).rows.find((r) => r.label === 'Monthly payment to own');
	near(row.amount, payment(382500, 6.75) + 450 + (382500 * 0.0038) / 12);
	const paid = calculator.run({ ...values, down: '20', pmi: '100' }).rows.at(-1).amount;
	near(paid, payment(340000, 6.75) + 450);
});

for (const cash of ['0', '20000', '40000', '71000', '90000', '2000000'])
	test(`afford never goes over the budget with $${cash} down`, () => {
		const f = findCalculator('afford').figures(
			valuesFor('afford', { income: '9000', debts: '600', cash, rate: '6.75' })
		);
		assert.ok(f.total <= f.housing + 0.01);
		near(f.total, f.payment + f.pmi + f.taxIns);
		const down = (f.cash / f.price) * 100;
		assert.equal(f.pmi > 0, down < 20);
		if (Math.abs(down - 20) > 0.01) near(f.total, f.housing);
	});

test('refinance costs follow the cash you can really take', () => {
	const calculator = findCalculator('refinance');
	const values = valuesFor('refinance', {
		value: '450000',
		balance: '280000',
		currentRate: '7.5',
		rate: '6.25'
	});
	const asks = ['', '40000', '200000'].map((cashOut) => calculator.figures({ ...values, cashOut }));
	for (const f of asks) near(f.room, 337500 / 1.02 - 280000);
	near(asks[1].costs, 6400);
	near(asks[2].costs, 6617.65);
	near(asks[2].newLoan, 337500);
	assert.match(calculator.plain({ ...values, term: '15' }), /15-year loan pays off sooner/);
	assert.match(calculator.plain(values), /30-year loan restarts the clock/);
});

for (const typed of [{}, { down: '10' }, { down: '10', tax: '250', ins: '120' }])
	test(`the property page agrees with Cash flow, ${JSON.stringify(typed)}`, () => {
		const address = '1 Main St, Cleveland, OH 44102';
		const deal = { price: '180000', rent: '1600', down: '25', rate: '7', term: '30', ...typed };
		const mine = propertyResult({ address, ...deal });
		const calculator = findCalculator('cash-flow');
		const values = valuesFor('cash-flow', { ...deal, taxState: stateFrom(address) });
		near(mine.cashFlow, calculator.run(values).value);
		near(mine.cashOnCash, cashReturn(calculator, values));
		near(
			mine.rows.reduce((sum, row) => sum + (row.lead ? row.amount : -row.amount), 0),
			mine.cashFlow
		);
	});

test('Make it work and the page show the same return for furnished rentals', () => {
	const typed = {
		price: '400000',
		down: '25',
		rate: '7',
		mtrRent: '5000',
		mtrOpex: '1300',
		mtrFurnish: '15000',
		adr: '260',
		occ: '65',
		strOpex: '1200',
		strFurnish: '28000'
	};
	for (const id of ['mid-term', 'short-term', 'rental-strategy']) {
		const calculator = findCalculator(id);
		const values = valuesFor(id, typed);
		near(returns(calculator, values).cash, cashReturn(calculator, values));
	}
});

test('BRRRR at scale never asks for a $0 appraisal', () => {
	const calculator = findCalculator('brrrr-scale');
	const values = valuesFor('brrrr-scale', {
		cash: '300000',
		goal: '1',
		price: '150000',
		rehab: '40000'
	});
	const summary = calculator.run(values);
	assert.equal(summary.value, 194500);
	assert.match(summary.label, /pay cash/);
	assert.match(calculator.plain(values), /don’t need a refinance/);
	assert.ok(calculator.receipt(values).ratios.every((r) => r.value > 0));
});

test('subject-to adds no PMI or lender fees to the seller’s loan', () => {
	const base = findCalculator('cash-flow');
	const values = valuesFor('cash-flow', {
		price: '300000',
		down: '5',
		subDown: '15000',
		rate: '3.5',
		rent: '2400',
		tax: '250',
		ins: '120'
	});
	const calculator = withOptions(base, { subTo: true });
	near(calculator.run(values).value, 2400 * 0.85 - payment(285000, 3.5) - 370);
	near(
		cashReturn(calculator, values),
		((calculator.run(values).value * 12) / (15000 + 3000)) * 100
	);
	assert.equal(loanFor(calculator, values).pmi, 0);
	assert.equal(calculator.steps.find((s) => s.key === 'loanClosing').guess(values), 3000);
	near(calculator.run({ ...values, pmi: '80' }).value, calculator.run(values).value - 80);
	const fee = { ...values, loanClosing: '5000' };
	near(cashReturn(calculator, fee), ((calculator.run(fee).value * 12) / 20000) * 100);
});

test('the lender test matches the DSCR calculator', () => {
	const values = valuesFor('dscr', {
		price: '300000',
		down: '25',
		rate: '7',
		rent: '2600',
		tax: '250',
		ins: '120',
		hoa: '50'
	});
	const calculator = findCalculator('dscr');
	near(evaluateDeal(values).dscr, calculator.run(values).value, 1e-9);
	const lines = calculator.receipt(values).groups.flatMap((g) => g.lines);
	near(
		lines.filter((l) => l.kind === 'out').reduce((sum, l) => sum + l.amount, 0),
		calculator.figures(values).payment
	);
});

test('the best way to rent it estimates tax from the price and state', () => {
	const values = {
		price: '500000',
		down: '25',
		rate: '7',
		rent: '3500',
		mtrRent: '4500',
		tax: '',
		ins: '100',
		taxState: 'NJ'
	};
	const at = (own) => rentalPick(own).rows.find((row) => row.key === 'ltr').cashFlow;
	near(at(values), at({ ...values, tax: String(Math.round(taxGuess(values))) }));
});
