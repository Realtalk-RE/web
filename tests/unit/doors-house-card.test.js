import test from 'node:test';
import assert from 'node:assert/strict';
import {
	billsInHoa,
	cardFromHouse,
	cardIsBehind,
	madeFromHouse,
	missingForCard
} from '../../src/lib/doors/houseCard.js';
import { blankDraft, houseFrom } from '../../src/lib/doors/record.js';
import { readCard } from '../../src/lib/vault/dealCard.js';
import { dealFacts } from '../../src/lib/vault/dealFacts.js';

const house = (changes = {}) =>
	houseFrom({
		...blankDraft(),
		address: '12 Sample St',
		city: 'Mesa, AZ',
		value: '400000',
		paid: '300000',
		down: '75000',
		rehab: '10000',
		misc: '6000',
		credit: '1000',
		rent: '2500',
		tax: '2400',
		insurance: '1200',
		repairs: '5',
		vacancy: '4',
		hoa: '30',
		hasLoan: 'yes',
		loans: [
			{
				kind: '',
				type: '15-yr fixed',
				servicer: '',
				rate: '5',
				balance: '200000',
				payment: '1800',
				escrow: 'no'
			}
		],
		...changes
	});

test('a card for a house you own uses its own numbers', () => {
	const card = cardFromHouse(house());
	assert.equal(card.deal_address, '12 Sample St, Mesa, AZ');
	assert.equal(card.down, '25');
	assert.equal(card.term, '15');
	assert.equal(card.tax, '200');
	assert.equal(card.ins, '100');
	assert.equal(card.capex, '0');
	const { calculator, values } = readCard(card);
	const facts = dealFacts(calculator, values);
	assert.equal(facts.price, 300000);
	assert.equal(facts.capital, 90000);
	assert.equal(calculator.run(values).note, 'No estimates');
});

test('a paid-off house has no loan on its card', () => {
	const paidOff = house({ hasLoan: 'no', loans: [], down: '' });
	assert.deepEqual(missingForCard(paidOff), []);
	const { calculator, values } = readCard(cardFromHouse(paidOff));
	assert.equal(Math.round(calculator.run(values).value), 2500 - 200 - 100 - 30 - 225);
});

test('utilities and other bills still count against cash flow', () => {
	const billed = house({ utilities: '80', other: '20' });
	assert.equal(cardFromHouse(billed).hoa, '130');
	assert.equal(billsInHoa(billed), true);
	assert.equal(billsInHoa(house()), false);
});

test('the card asks for missing numbers instead of guessing', () => {
	const bare = house({ down: '', rent: '', tax: '', insurance: '', hasLoan: '', loans: [] });
	assert.deepEqual(
		missingForCard(bare).map(({ label }) => label),
		['down payment', 'interest rate', 'rent', 'property tax', 'insurance']
	);
	assert.deepEqual(missingForCard(house()), []);
});

test('a card made here can be updated, and one from before you bought is left alone', () => {
	const made = { ...house(), card: cardFromHouse(house()) };
	assert.equal(madeFromHouse(made.card), true);
	assert.equal(cardIsBehind(made), false);
	assert.equal(cardIsBehind({ ...made, rent: 2600 }), true);
	const bought = { ...house(), card: { calculator: 'cash-flow', price: '290000' } };
	assert.equal(cardIsBehind(bought), false);
});
