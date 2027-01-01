import assert from 'node:assert/strict';
import test from 'node:test';
import { readAsset } from '#lib/doors/assets.js';
import { columnFor } from '#lib/doors/columns.js';
import {
	blankDraft,
	detailsFrom,
	draftFrom,
	houseFrom,
	houseFromProperty,
	newLoan,
	positionOf
} from '#lib/doors/record.js';
import { costsOf, equityOf } from '#lib/doors/numbers.js';
import { areaFinder } from '#lib/server/optimize/finder.js';
import { EXAMPLE_RATE } from '#lib/optimize/assumptions.js';
import {
	afterMove,
	clashes,
	fewOptions,
	findMoves,
	isOption,
	planTotals,
	unitRentGuess
} from '#lib/optimize/moves.js';
import { advisorFor } from '#lib/optimize/advisors.js';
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

const stays = {
	furnished: {
		name: 'Test Metro',
		shortDemand: 'High',
		mediumDemand: 'High',
		rows: Array(5).fill([250, 0, 4000, 6000, 3000, 3600, 0, 1, 1])
	}
};
const typesFor = (one, area = stays) =>
	findMoves([one], { [one.id]: area }, EXAMPLE_RATE)
		.filter(({ houseId }) => houseId)
		.map(({ type }) => type);

test('a short-term rental earning less than typical gets a facelift, not a switch to nightly', () => {
	const poor = house('a', { use: 'str', beds: '3', rent: '2500', vacancy: '0' });
	const moves = findMoves([poor], { a: stays }, EXAMPLE_RATE);
	const facelift = moves.find(({ type }) => type === 'facelift');
	assert.equal(afterMove(poor, facelift).cashFlow, costsOf(poor).cashFlow + facelift.gain);
	assert.ok(!moves.some(({ way }) => way === 'short'));
	assert.ok(!moves.some(({ type }) => type === 'vacancy'));
	assert.ok(!typesFor(house('a', { use: 'ltr', beds: '3' })).includes('facelift'));
	assert.ok(!typesFor(house('a', { use: 'str', beds: '3', rent: '4000' })).includes('facelift'));
});

test('a house hack is never told to sell or 1031, and commercial skips home averages', () => {
	const over = { rent: '900', tax: '9000' };
	const loan = { rate: '8.5', payment: '1900' };
	assert.ok(typesFor(house('a', { ...over, use: 'ltr' }, loan)).includes('sell'));
	const hack = typesFor(house('a', { ...over, use: 'househack' }, loan));
	assert.ok(!hack.includes('sell') && !hack.includes('swap') && hack.includes('refinance'));
	const shop = typesFor(house('a', { ...over, use: 'commercial' }, loan));
	for (const type of ['tax', 'insurance', 'refinance', 'furnish']) assert.ok(!shop.includes(type));
});

test('loan options go to The One Brokerage and short-term rental help to Coast to Coast', () => {
	const stay = house('a', { use: 'str' });
	assert.equal(advisorFor({ type: 'refinance' }, stay).company, 'The One Brokerage');
	assert.equal(advisorFor({ type: 'facelift' }, stay).company, 'Coast to Coast Getaways');
	assert.equal(advisorFor({ type: 'tax' }, stay), null);
});

test('asset types read from a spreadsheet and survive a save', () => {
	assert.deepEqual(
		['STR', 'Mid-term', 'Long term', 'House hacking', 'Commercial', 'Other', '?'].map(readAsset),
		['str', 'mtr', 'ltr', 'househack', 'commercial', 'other', '']
	);
	assert.equal(columnFor('Asset type'), 'use');
	assert.equal(draftFrom(house('a', { use: 'mtr' })).use, 'mtr');
	assert.equal(detailsFrom(house('a', { use: 'mtr' })).use, 'mtr');
});

test('a second loan is named by its position and counts toward what is owed', () => {
	const one = { ...newLoan('30-yr fixed'), balance: '200000', rate: '5', payment: '1100' };
	const withSecond = (type) =>
		house('a', { loans: [one, { ...newLoan(type), balance: '30000', rate: '9', payment: '250' }] });
	assert.deepEqual(
		['HELOC', '30-yr fixed'].map((type) => withSecond(type).loans[1].kind),
		['HELOC', 'Second mortgage']
	);
	assert.equal(equityOf(withSecond('HELOC')), 400000 - 230000);
	assert.equal(positionOf(1), 'Second position');
});

test('every HELOC can be paid off, and a new one is offered only with plenty of equity', () => {
	const first = { ...newLoan('30-yr fixed'), balance: '100000', rate: '4', payment: '600' };
	const line = { ...newLoan('HELOC'), balance: '20000', rate: '6', payment: '120' };
	const withLine = typesFor(house('a', { loans: [first, line] }));
	assert.ok(withLine.includes('payoff') && !withLine.includes('heloc'));
	const roomy = findMoves([house('a', { loans: [first] })], {}, EXAMPLE_RATE);
	assert.equal(roomy.find(({ type }) => type === 'heloc').worth, 'Up to $200,000');
	assert.ok(!typesFor(house('a', {}, { balance: '300000' })).includes('heloc'));
	assert.ok(!typesFor(house('a', { use: 'commercial', loans: [first] })).includes('heloc'));
});

test('furnished rentals below market get a review, listing, photo and amenity suggestions', () => {
	const tips = ['review', 'listing', 'photos', 'amenities'];
	const found = (over) =>
		tips.filter((tip) => typesFor(house('a', { beds: '3', ...over })).includes(tip));
	assert.deepEqual(found({ use: 'mtr', rent: '2000' }), tips);
	assert.deepEqual(found({ use: 'str', rent: '4200' }), tips);
	assert.deepEqual(found({ use: 'str', rent: '6500' }), []);
	assert.deepEqual(found({ use: 'ltr', rent: '2000' }), []);
	assert.equal(
		advisorFor({ type: 'photos' }, house('a', { use: 'mtr' })).company,
		'Coast to Coast Getaways'
	);
});

test('sell and 1031 shows under a 6% return on equity and not at or above it', () => {
	const returnOn = (one) => (costsOf(one).cashFlow * 12) / equityOf(one);
	const low = house('a', { rent: '2600' });
	const high = house('a', { rent: '3200' });
	assert.ok(returnOn(low) < 0.06 && returnOn(high) >= 0.06);
	assert.ok(typesFor(low).includes('swap'));
	assert.ok(!typesFor(high).includes('swap'));
});

test('a house hack gets a move-out option that adds the unit rent, and a next house hack', () => {
	const hack = house('a', { use: 'househack', units: '3', rent: '2500' });
	const find = (one) => findMoves([one], {}, EXAMPLE_RATE);
	const asked = find(hack).find(({ type }) => type === 'moveout');
	assert.ok(isOption(asked) && !asked.apply);
	assert.equal(unitRentGuess(hack), 1250);
	const answered = { ...hack, unitRent: 1200 };
	const move = find(answered).find(({ type }) => type === 'moveout');
	assert.equal(afterMove(answered, move).cashFlow, costsOf({ ...hack, rent: 3700 }).cashFlow);
	assert.ok(find(hack).some(({ type }) => type === 'nexthack'));
	assert.ok(!typesFor(house('a', { use: 'ltr' })).some((type) => /moveout|nexthack/.test(type)));
	const saved = houseFromProperty({ id: 'a', name: 'a' }, detailsFrom(answered));
	assert.equal(saved.unitRent, 1200);
});

test('coaching is offered only when there are few ways to improve the portfolio', () => {
	const home = house('a');
	const option = (type) => ({ type, houseId: 'a', apply: () => {} });
	const few = ['tax', 'rent', 'heloc', 'nexthack'].map(option);
	assert.ok(fewOptions([home], few));
	assert.ok(!fewOptions([home], [...few, option('swap')]));
	assert.ok(!fewOptions([], []));
});
