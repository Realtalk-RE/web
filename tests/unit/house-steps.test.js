import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator, prefillHref } from '../../src/lib/calculators/index.js';
import { HOUSE_FOR, HOUSE_KEYS } from '../../src/lib/calculators/house.js';

test('every single-property calculator starts with size, bedrooms and bathrooms', () => {
	for (const id of HOUSE_FOR) {
		const calc = findCalculator(id);
		assert.deepEqual(
			calc.steps.slice(0, 4).map((s) => s.key),
			HOUSE_KEYS,
			id
		);
		assert.equal(calc.steps.filter((s) => s.key === 'beds').length, 1, id);
		assert.deepEqual(calc.fields[0].keys, HOUSE_KEYS, id);
	}
});

test('calculators not about one house are left alone', () => {
	for (const id of ['taxes', 'afford', 'commercial', 'freedom-number']) {
		assert.ok(!findCalculator(id).steps.some((s) => s.key === 'homeBaths'), id);
	}
});

test('Section 8 keeps its own HUD bedroom question, now up front', () => {
	const beds = findCalculator('section-8-cash-flow').steps.find((s) => s.key === 'beds');
	assert.match(beds.hint, /HUD/);
});

test('the Rehab estimator asks about the house right after the ZIP code', () => {
	const rehab = findCalculator('rehab');
	const keys = rehab.stepsFor({}).map((s) => s.key);
	assert.deepEqual(keys.slice(0, 4), ['zip', 'sqft', 'beds', 'homeBaths']);
	const roofOnly = rehab.stepsFor({ sections: 'roof' }).map((s) => s.key);
	assert.ok(['sqft', 'beds', 'homeBaths'].every((k) => roofOnly.includes(k)));
});

test('blank redo counts in the Rehab estimator use the house’s counts', () => {
	const rehab = findCalculator('rehab');
	const run = (values) => rehab.figures({ zip: '', ...values });
	const one = run({ beds: '', homeBaths: '' });
	const three = run({ beds: '4', homeBaths: '3' });
	assert.ok(three.total > one.total);
	assert.equal(run({ beds: '4', homeBaths: '3', baths: '1' }).total < three.total, true);
});

test('a saved property fills the house questions', () => {
	const href = prefillHref(findCalculator('flip'), {
		address: '12 Elm St, Austin, TX 78704',
		price: '300000',
		details: { bedrooms: 3, bathrooms: 2, squareFeet: 1850 }
	});
	const params = new URL(href, 'https://realtalk.test').searchParams;
	assert.equal(params.get('sqft'), '1850');
	assert.equal(params.get('beds'), '3');
	assert.equal(params.get('homeBaths'), '2');
});
