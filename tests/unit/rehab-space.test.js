import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';
import { SPACE_TYPES } from '../../src/lib/calculators/planning.js';

const rehab = findCalculator('rehab');
const blankAreas = { zip: '', labor: '', contingency: '' };
const keys = (values) => rehab.stepsFor(values).map((s) => s.key);
const job = (f, label) => f.jobs.find((j) => j.label === label)?.total ?? 0;

test('the added space is a button, not a chip, until it is added', () => {
	const space = rehab.picker.types.find((t) => t.id === 'space');
	assert.equal(space.add, 'Add a space');
	assert.ok(!rehab.picker.selected({}).includes('space'));
	assert.equal(rehab.picker.labelFor(space, { spaceType: 'porch' }), 'Screened porch conversion');
	assert.equal(rehab.picker.labelFor(space, {}), 'Added space');
});

test('adding a space asks its questions, and the bedroom question only for basements and attics', () => {
	const asked = keys({ sections: 'space', spaceType: 'basement' });
	for (const k of ['spaceType', 'spaceSqft', 'spaceWalls', 'spaceWindows', 'spaceSleep']) {
		assert.ok(asked.includes(k), k);
	}
	assert.ok(!keys({ sections: 'space', spaceType: 'garage' }).includes('spaceSleep'));
	assert.ok(!keys({ sections: 'space' }).includes('spaceSleep'));
	assert.ok(!keys({}).some((k) => k.startsWith('space')));
});

test('a blank size uses the typical size for that kind of space', () => {
	for (const [type, s] of Object.entries(SPACE_TYPES)) {
		const f = rehab.figures({ ...blankAreas, sections: 'space', spaceType: type });
		assert.equal(f.spaceSqft, s.size, type);
		assert.ok(f.spaceEstimated, type);
	}
});

test('an open porch builds walls and windows; framed walls build neither', () => {
	const open = rehab.figures({ ...blankAreas, sections: 'space', spaceType: 'porch' });
	assert.ok(job(open, 'New outside walls') > 0);
	assert.equal(open.spaceWindows, Math.round((3 * Math.sqrt(200)) / 8));
	const framed = rehab.figures({
		...blankAreas,
		sections: 'space',
		spaceType: 'porch',
		spaceWalls: 'framed'
	});
	assert.equal(job(framed, 'New outside walls'), 0);
	assert.equal(framed.spaceWindows, 0);
});

test('a basement bedroom with a bath adds egress, plumbing and an ejector pump', () => {
	const f = rehab.figures({
		...blankAreas,
		sections: 'space',
		spaceType: 'basement',
		spaceSleep: 'yes',
		spaceBath: 'full'
	});
	assert.equal(job(f, 'Egress window for a bedroom'), SPACE_TYPES.basement.egress);
	assert.ok(job(f, 'New bathroom') > 0);
	assert.ok(job(f, 'New water and drain lines') > 0);
	assert.ok(job(f, 'Pump to lift the bath to the sewer') > 0);
	assert.deepEqual(
		f.extras.map((x) => x.label),
		['Permit for the new space']
	);
});

test('a garage bedroom answer is ignored, and a full gut permit covers the space', () => {
	const garage = rehab.figures({
		...blankAreas,
		sections: 'space',
		spaceType: 'garage',
		spaceSleep: 'yes'
	});
	assert.equal(job(garage, 'Egress window for a bedroom'), 0);
	assert.ok(job(garage, 'Wall in the garage door') > 0);
	const gut = rehab.figures({
		...blankAreas,
		sections: 'interior,space',
		level: 'full',
		spaceType: 'garage'
	});
	assert.ok(!gut.extras.some((x) => x.label === 'Permit for the new space'));
});

test('adding a space leaves the rest of the rehab alone', () => {
	const before = rehab.figures({ ...blankAreas });
	const after = rehab.figures({
		...blankAreas,
		sections: 'interior,kitchen,baths,flooring,paint,space',
		spaceType: 'sunroom',
		spaceSqft: '200',
		spaceHeat: 'none'
	});
	for (const label of ['Kitchens', 'Bathrooms', 'Walls, trim, doors and lights']) {
		assert.equal(job(after, label), job(before, label), label);
	}
	// Blank flooring and paint areas cover the new space too.
	assert.equal(after.floor.sqft, before.floor.sqft + 200);
	assert.ok(after.total > before.total);
});
