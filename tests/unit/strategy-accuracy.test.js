import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { findCalculator } = await import('#lib/calculators/index.js');
const { EXAMPLE_ONLY } = await import('#lib/calculators/keepSuggestion.js');
const { suggested, cells } = await import('#lib/calculators/quickList.js');
const { rentalPick } = await import('../../src/routes/analyze/chartModel.js');

const STRATEGIES = [
	'cash-flow',
	'brrrr',
	'flip',
	'house-hack',
	'small-multifamily',
	'short-term',
	'mid-term',
	'section-8-cash-flow',
	'better-than-cash-flow'
];
const deal = {
	price: '250000',
	rate: '7',
	rent: '2200',
	rehab: '40000',
	arv: '360000',
	units: '3',
	unitRent1: '1100',
	unitRent2: '1000',
	unitRent3: '900',
	adr: '200',
	strOpex: '1500',
	strFurnish: '20000',
	mtrRent: '3300',
	mtrOpex: '900',
	mtrFurnish: '12000',
	fmr: '1800',
	expenses: '700'
};

const setup = (id, typed = {}) => {
	const calculator = findCalculator(id);
	const values = Object.fromEntries(
		calculator.steps.map((s) => [s.key, typed[s.key] ?? deal[s.key] ?? s.default ?? ''])
	);
	const fields = calculator.steps.map((s) => ({
		...s,
		decimal: s.suffix === '%' || !!s.decimal,
		optional: !!s.canSkip || s.key === 'down',
		example: !s.guess && !!EXAMPLE_ONLY[id]?.includes(s.key)
	}));
	return { calculator, values, fields };
};
const near = (a, b, within, label) =>
	assert.ok(Math.abs(a - b) <= within, `${label}: ${a} is not within ${within} of ${b}`);
const returnOf = (calculator, values) =>
	calculator.receipt(values).ratios.find((r) => /^cash.on.cash/i.test(r.label)).value;

for (const id of STRATEGIES)
	test(`${id}: the gray suggestions are the numbers the result uses`, () => {
		const { calculator, values, fields } = setup(id);
		const kept = { ...values };
		for (const f of fields) if (kept[f.key] === '') kept[f.key] = suggested(f, values);
		const before = calculator.run(values).value;
		near(calculator.run(kept).value, before, Math.max(3, Math.abs(before) * 0.001), id);
	});

for (const id of ['cash-flow', 'house-hack', 'short-term', 'mid-term'])
	test(`${id}: the return is a year of the cash flow shown over all the cash put in`, () => {
		const { calculator, values } = setup(id, { hoa: '60', down: '25', loanClosing: '9000' });
		const furnish = Number(values.strFurnish || values.mtrFurnish || 0);
		const cash = 250000 * 0.25 + 9000 + furnish;
		near(
			returnOf(calculator, values),
			((calculator.run(values).value * 12) / cash) * 100,
			0.001,
			id
		);
	});

test('short-term counts HOA, repairs and big replacements in the receipt too', () => {
	const { calculator, values } = setup('short-term', { hoa: '60' });
	const receipt = calculator.receipt(values);
	const total = receipt.groups
		.flatMap((g) => g.lines)
		.reduce((sum, l) => sum + (l.kind === 'in' ? l.amount : -l.amount), 0);
	near(total, calculator.run(values).value, 0.001, 'receipt');
});

test('2–4 units uses the closing costs you type', () => {
	const { calculator, values } = setup('small-multifamily', { loanClosing: '5000' });
	assert.equal(calculator.figures(values).cash, 250000 * 0.25 + 5000);
});

test('a flip counts the monthly holding costs in the cash you put in', () => {
	const { calculator, values } = setup('flip');
	const f = calculator.figures(values);
	near(f.cashIn, 25000 + 40000 + f.buyClosing + f.pointsCost + f.interest + f.upkeep, 0.01, 'flip');
});

test('the best way to rent it matches each strategy’s own cash flow', () => {
	const { calculator, values } = setup('short-term', { hoa: '60' });
	const pick = rentalPick({ ...values, rent: '2200' });
	near(
		pick.rows.find((row) => row.key === 'str').cashFlow,
		calculator.run(values).value,
		0.001,
		'pick'
	);
});

test('repairs on a short-term rental are a share of the bookings', () => {
	const { fields, values } = setup('short-term');
	const maintenance = fields.find((f) => f.key === 'maintenance');
	assert.equal(cells('monthly', maintenance, fields, values)[0], '$198');
});

test('Better Than Cash Flow names the growth and tax numbers it used', () => {
	const { calculator, values } = setup('better-than-cash-flow', {
		rentGrowth: '5',
		taxBracket: '32'
	});
	assert.match(calculator.plain(values), /5% rent growth.*32% tax bracket/);
});
