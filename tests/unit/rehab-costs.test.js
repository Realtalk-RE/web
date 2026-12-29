import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';
import { buildBid } from '../../src/lib/calculators/rehabBid.js';
import { hvacSize } from '../../src/lib/calculators/rehabCosts.js';

const rehab = findCalculator('rehab');
const figures = (values) => rehab.figures({ zip: '', labor: '', contingency: '', ...values });
const close = (a, b, message) => assert.ok(Math.abs(a - b) < 1, `${message ?? ''} ${a} vs ${b}`);
const job = (f, start) => f.jobs.find((j) => j.label.startsWith(start) && j.total);
const permits = (f) => f.extras.find((x) => x.label === 'Permits')?.amount ?? 0;

test('overhead and profit is added to materials and labor, and 0 turns it off', () => {
	const f = figures({});
	assert.equal(f.overheadPct, 43);
	close(f.overhead, (f.materialsTotal + f.laborTotal) * 0.43);
	const none = figures({ overhead: '0' });
	assert.equal(none.overhead, 0);
	close(f.total - none.total, f.overhead * 1.1);
});

test('parts priced as a finished job do not get overhead twice', () => {
	const f = figures({ sections: 'windows,siding,waterHeater,panel,sewer,foundation' });
	assert.ok(f.materialsTotal + f.laborTotal > 0);
	assert.equal(f.overhead, 0);
});

test('heating and cooling grows with the house', () => {
	assert.deepEqual(hvacSize(1600), { systems: 1, each: 3, tons: 3 });
	assert.deepEqual(hvacSize(4000), { systems: 2, each: 4, tons: 8 });
	const at = (sqft) => job(figures({ sections: 'hvac', sqft }), 'Heating').total;
	assert.ok(at('1000') < at('1600') && at('1600') < at('2400') && at('2400') < at('4000'));
});

test('permits follow the work, and a full gut permit is not charged twice', () => {
	assert.ok(permits(figures({ sections: 'kitchen,roof,hvac' })) > 0);
	assert.equal(permits(figures({ sections: 'kitchen,paint', level: 'cosmetic' })), 0);
	assert.equal(permits(figures({ sections: 'paint,flooring' })), 0);
	assert.equal(permits(figures({ sections: 'interior,roof,hvac', level: 'full' })), 2000);
	const both = figures({ sections: 'kitchen,space', spaceType: 'garage' });
	assert.deepEqual(
		both.extras.map((x) => x.label),
		['Permits', 'Permit for the new space']
	);
});

test('each room can have its own depth', () => {
	const sections = 'kitchen,bedrooms';
	const mixed = figures({
		sections,
		level: 'mixed',
		kitchenLevel: 'full',
		bedroomLevel: 'cosmetic'
	});
	assert.equal(mixed.kitchens, figures({ sections, level: 'full' }).kitchens);
	assert.equal(mixed.bedrooms, figures({ sections, level: 'cosmetic' }).bedrooms);
	const keys = (values) => rehab.stepsFor(values).map((s) => s.key);
	assert.ok(keys({ sections, level: 'mixed' }).includes('kitchenLevel'));
	assert.ok(!keys({ sections, level: 'mixed' }).includes('bathLevel'));
	assert.ok(!keys({ sections, level: 'full' }).includes('kitchenLevel'));
});

test('typed amounts are used as typed, zero included', () => {
	assert.equal(figures({ sections: 'sewer', sewerFeet: '0' }).materialsTotal, 0);
	assert.equal(figures({ sections: 'windows', windows: '0' }).materialsTotal, 0);
	const quote = figures({ sections: 'foundation', foundationCost: '10000', labor: '130' });
	close(quote.materialsTotal + quote.laborTotal, 10000);
});

test('the printed bid adds up to the estimate', () => {
	const values = {
		sections: 'kitchen,baths,hvac,windows,foundation',
		foundationCost: '9000',
		homeBaths: '2'
	};
	const national = figures(values);
	const bid = buildBid({
		jobs: national.jobs,
		allowances: national.extras,
		laborIndex: 120,
		overheadPercent: national.overheadPct
	});
	const page = figures({ ...values, labor: '120' });
	assert.ok(Math.abs(bid.total - page.total) < 15, `${bid.total} vs ${page.total}`);
});

test('every part has a line on the receipt and in the plain summary', () => {
	const values = {
		sections: rehab.picker.types.map((t) => t.id).join(','),
		spaceType: 'basement',
		fence: '100'
	};
	assert.doesNotMatch(rehab.plain(values), /undefined|NaN/);
	for (const group of rehab.receipt(values).groups)
		for (const l of group.lines) assert.ok(Number.isFinite(l.amount), l.label);
	const home = rehab.receipt(values).groups.find((g) => g.label.startsWith('Materials'));
	assert.ok(!home.lines.some((l) => /Windows|Sewer|Foundation/.test(l.label)));
	const sum = rehab
		.receipt(values)
		.groups.flatMap((g) => g.lines)
		.reduce((all, l) => all + l.amount, 0);
	close(sum, rehab.run(values).value);
	assert.ok(rehab.sources.every((s) => s.what && s.from));
});
