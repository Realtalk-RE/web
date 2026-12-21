import './support/stubClerk.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { PORTFOLIO_GROUPS, figureGroups, snapshotFigures, totalsOf } =
	await import('../../src/lib/portfolio/holdings.js');

const owned = {
	id: 'a',
	value: 200000,
	purchase_price: 150000,
	loan_balance: 100000,
	monthly_rent: 2000
};
const groupsFor = (properties) =>
	figureGroups(snapshotFigures(totalsOf(properties)), PORTFOLIO_GROUPS);

test('the cards do not repeat the figures already shown above them', () => {
	const labels = groupsFor([owned]).flatMap((group) => group.figures.map((f) => f.label));
	assert.deepEqual(labels, ['You paid', 'Loan balance', 'Equity', 'Cap rate', 'Cash-on-cash']);
});

test('a card with nothing to show is left out', () => {
	const titles = groupsFor([{ id: 'b', monthly_rent: 900 }]).map((group) => group.title);
	assert.deepEqual(titles, ['Equity']);
});
