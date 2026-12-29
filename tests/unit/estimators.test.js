import test from 'node:test';
import assert from 'node:assert/strict';
import { ESTIMATORS } from '#lib/nav.js';
import { bigRepairs } from '#lib/estimators/bigRepairs.js';
import { TOOLS, findTool, startValues } from '#lib/estimators/tools.js';
import { NO_TRANSFER_TAX, transferTax } from '#lib/estimators/transferTax.js';
import { utilityBills } from '#lib/estimators/utilityBills.js';
import { placeOf, stateOfZip } from '#lib/estimators/zipState.js';
import { TAX_RATES } from '#lib/calculators/costs.js';

const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual}`);
const run = (id, typed, found = {}) => {
	const tool = findTool(id);
	return tool.estimate({
		values: { ...startValues(tool), ...typed },
		zip: '44102',
		state: 'OH',
		area: {},
		...found
	});
};

test('every tool has a tab, and every tab has a page', () => {
	const tabs = ESTIMATORS.filter(({ id }) => !['rent', 'rehab'].includes(id));
	assert.deepEqual(
		tabs.map(({ id }) => id),
		TOOLS.map(({ id }) => id)
	);
	for (const { id, href } of tabs) assert.equal(href, `/estimators/${id}`);
});

test('a ZIP code gives its state', () => {
	const known = { 44102: 'OH', '06390': 'CT', 20001: 'DC', 20101: 'VA', 73301: 'TX', 88510: 'TX' };
	for (const [zip, state] of Object.entries(known)) assert.equal(stateOfZip(zip), state);
	assert.equal(stateOfZip('00601'), '');
	assert.equal(stateOfZip('123'), '');
	assert.deepEqual(placeOf('1 Main St, Reno, NV 89501'), { zip: '89501', state: 'NV' });
});

test('transfer tax follows each state’s brackets and who pays', () => {
	near(transferTax('NJ', 325000, 'seller'), 1910);
	near(transferTax('FL', 200000, 'seller'), 1400);
	assert.equal(transferTax('FL', 200000, 'buyer'), 0);
	near(transferTax('PA', 200000, 'buyer'), 2000);
	near(transferTax('NY', 1000000, 'buyer'), 10000);
	assert.equal(transferTax('NY', 999999, 'buyer'), 0);
	near(transferTax('DC', 400000, 'seller'), 5800);
	near(transferTax('DC', 399999, 'seller'), 4399.99);
	near(transferTax('CT', 1000000, 'seller'), 11000);
	near(transferTax('HI', 600000, 'seller'), 1500);
	near(transferTax('NJ', 1000000, 'seller') - transferTax('NJ', 999999, 'seller'), 0.0116);
	near(transferTax('NJ', 1500000, 'seller'), 870 + 425 + 3360 + 3180 + 1740 + 6050 + 15000);
	for (const state of Object.keys(TAX_RATES)) {
		const all = transferTax(state, 300000, 'seller') + transferTax(state, 300000, 'buyer');
		assert.equal(all === 0, NO_TRANSFER_TAX.includes(state), state);
		assert.ok(all <= 300000 * 0.045, state);
	}
});

test('utilities cover every state, grow with size and drop gas when there is none', () => {
	for (const state of Object.keys(TAX_RATES)) {
		const { total } = utilityBills(state, 1650, true);
		assert.ok(total > 200 && total < 600, `${state} ${total}`);
	}
	assert.equal(Math.round(utilityBills('OH', 1650, true).electricity), 135);
	assert.ok(utilityBills('OH', 2500, true).total > utilityBills('OH', 1200, true).total);
	assert.equal(utilityBills('OH', 1650, false).gas, 0);
	assert.equal(utilityBills('', 1650, true), null);
});

test('big repairs spread the cost over the years left', () => {
	const roof = (ages) => bigRepairs({ sqft: 1450, ages }).items[0];
	near(roof({ roofAge: 0 }).monthly, roof({}).monthly);
	near(roof({ roofAge: 22 }).monthly, roof({}).cost / 36);
	near(roof({ roofAge: 60 }).monthly, roof({}).cost / 12);
	assert.equal(roof({ roofAge: 22 }).soon, true);
	assert.equal(roof({}).soon, false);
});

test('closing costs depend on the side, the loan and the state', () => {
	const buy = run('closing-costs', { price: '200,000' });
	assert.equal(buy.figures[0].value, '$4,800');
	const cash = run('closing-costs', { price: '200,000', down: 'Cash, no loan' });
	assert.equal(cash.figures[0].value, '$2,993');
	const sell = run('closing-costs', { price: '200,000', side: 'Selling' });
	assert.equal(sell.value, '$14,800');
	assert.match(sell.actions[0].href, /arv=200000&sellClosing=14800/);
});

test('expenses use the Cash flow defaults and add a manager only when asked', () => {
	const alone = run('expenses', { price: '200,000', rent: '2,000' });
	assert.equal(alone.value, '$673');
	const managed = run('expenses', {
		price: '200,000',
		rent: '2,000',
		manager: 'Manager, 10% of rent'
	});
	assert.equal(managed.value, '$873');
	assert.match(managed.actions[0].href, /management=10/);
});

test('ARV uses the asking price per foot, then Zillow, then nothing', () => {
	const zillow = { top: 306000, byBeds: [0, 0, 122000, 0, 0], as_of: '2026-11' };
	const price = { perSqft: 115, medianSqft: 1563, as_of: '2026-11', zillow };
	assert.equal(run('arv', { sqft: '1,450' }, { area: { price } }).value, '$167,000');
	assert.equal(run('arv', {}, { area: { price } }).value, '$180,000');
	const bare = { perSqft: 0, medianSqft: 0, as_of: '2026-11', zillow };
	assert.equal(run('arv', {}, { area: { price: bare } }).value, '$122,000');
	assert.equal(run('arv', {}, { area: { price: { ...bare, zillow: null } } }), null);
});
