import assert from 'node:assert/strict';
import test from 'node:test';
import { draftFrom, houseFrom, blankDraft, newLoan } from '#lib/doors/record.js';
import { costsOf, equityOf } from '#lib/doors/numbers.js';
import { areaFinder } from '#lib/server/optimize/finder.js';
import { EXAMPLE_RATE } from '#lib/optimize/assumptions.js';
import { afterMove, clashes, findMoves, isOption, planTotals } from '#lib/optimize/moves.js';
import { payOff, spanOf } from '#lib/optimize/payoff.js';
import { placeOnRing, shortestTurn } from '#lib/optimize/orbit.js';
import { openingLine, whatIsMissing } from '#lib/optimize/review.js';

const house = (id, over = {}, loan = {}) => ({
	...houseFrom({
		...blankDraft(),
		address: `${id} Test St`,
		city: 'Mesa, AZ',
		paid: '300000',
		value: '400000',
		down: '60000',
		rent: '2500',
		tax: '2000',
		insurance: '4000',
		repairs: '5',
		vacancy: '5',
		hasLoan: 'yes',
		managedBy: 'me',
		loans: [
			{
				...newLoan('30-yr fixed'),
				balance: '230000',
				rate: '4',
				payment: '1200',
				escrow: 'no',
				...loan
			}
		],
		...over
	}),
	id
});

test('a loan far above the going rate gets a refinance that lowers the payment', () => {
	const costly = house('a', {}, { rate: '8.5', payment: '1900' });
	const move = findMoves([costly], {}, EXAMPLE_RATE).find(({ type }) => type === 'refinance');
	assert.ok(move.gain > 0);
	assert.equal(afterMove(costly, move).cashFlow, costsOf(costly).cashFlow + move.gain);
	assert.match(move.note, /example/);
});

test('a loan below the going rate is never told to refinance', () => {
	assert.ok(!findMoves([house('a')], {}, EXAMPLE_RATE).some(({ type }) => type === 'refinance'));
});

test('no rent increase is suggested without a real market rent', () => {
	assert.ok(
		!findMoves([house('a')], { a: { rent: null } }, EXAMPLE_RATE).some((m) => m.type === 'rent')
	);
});

test('a house with missing numbers gets no options and says what it needs', () => {
	const unfinished = house('a', { rent: '' });
	assert.equal(findMoves([unfinished], {}, EXAMPLE_RATE).filter(isOption).length, 0);
	assert.equal(whatIsMissing(unfinished).step, 'costs');
});

test('selling clashes with every other option on that house and leaves the others alone', () => {
	const losing = house('a', { rent: '1200' }, { rate: '8.5', payment: '1900' });
	const other = house('b', {}, { rate: '8.5', payment: '1900' });
	const moves = findMoves([losing, other], {}, EXAMPLE_RATE);
	const sell = moves.find(({ type, houseId }) => type === 'sell' && houseId === 'a');
	for (const move of moves.filter((m) => m !== sell && m.houseId === 'a' && m.apply))
		assert.ok(clashes(sell, move), move.id);
	assert.ok(!moves.filter((m) => m.houseId === 'b').some((m) => clashes(sell, m)));
});

test('an empty plan matches today and selling removes only that house', () => {
	const losing = house('a', { rent: '1200' });
	const other = house('b');
	const both = [losing, other];
	const moves = findMoves(both, {}, EXAMPLE_RATE);
	assert.equal(
		planTotals(both, moves, []).cashFlow,
		costsOf(losing).cashFlow + costsOf(other).cashFlow
	);
	const sell = moves.find(({ type, houseId }) => type === 'sell' && houseId === 'a');
	const after = planTotals(both, moves, [sell.id]);
	assert.equal(after.cashFlow, costsOf(other).cashFlow);
	assert.equal(after.equity, equityOf(other));
});

test('the opening line adds up when some houses lose money', () => {
	assert.match(openingLine([house('a', { rent: '1200' }), house('b')]), /^a Test St loses \$/);
	assert.match(openingLine([house('b')]), /making money/);
});

test('the snowball pays the smallest loan first and beats today’s payments', () => {
	const debts = [
		{ balance: 50000, rate: 6, payment: 600 },
		{ balance: 9000, rate: 5, payment: 200 }
	];
	const rolled = payOff(debts, 300, true);
	const today = payOff(debts, 0, false);
	assert.equal(rolled.order[0].start, 9000);
	assert.ok(rolled.finished && rolled.months < today.months && rolled.interest < today.interest);
	assert.equal(spanOf(25), '2 years, 1 month');
});

test('a payment that never covers interest is reported as not finished', () => {
	assert.equal(payOff([{ balance: 100000, rate: 12, payment: 500 }], 0, false).finished, false);
});

test('area numbers need a known town and state', () => {
	const areaFor = areaFinder(
		[],
		{ as_of: 'x', zips: { 85201: [250, 1500, 10, null, 'mesa, az'] } },
		{ areas: {} }
	);
	assert.equal(areaFor('Mesa, AZ').homes.sqft, 1500);
	assert.equal(areaFor('Mesa'), null);
	assert.equal(areaFor('Nowhere, AZ'), null);
});

test('the ring keeps the chosen house in front and turns the short way', () => {
	assert.equal(shortestTurn(0, 5, 6), -1);
	assert.equal(shortestTurn(5, 0, 6), 6);
	const depths = [0, 1, 2, 3].map((i) => placeOnRing(i, 2, 4).depth);
	assert.equal(Math.max(...depths), depths[2]);
	assert.equal([...Array(20).keys()].filter((i) => placeOnRing(i, 0, 20).shown).length, 9);
});

test('a finished house reads back into the form unchanged', () => {
	const saved = house('a');
	const { id, ...again } = { ...houseFrom(draftFrom(saved), saved) };
	assert.equal(id, 'a');
	assert.deepEqual(again.costs, saved.costs);
	assert.deepEqual(again.loans, saved.loans);
});
