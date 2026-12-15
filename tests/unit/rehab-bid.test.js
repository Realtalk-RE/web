import test from 'node:test';
import assert from 'node:assert/strict';
import {
	bidAsText,
	buildBid,
	resolveContingency,
	resolveLaborIndex
} from '../../src/lib/calculators/rehabBid.js';

const JOBS = [
	{ label: 'Kitchens', materials: 6000, labor: 4000 },
	{ label: 'Bathrooms', materials: 2500.4, labor: 1500.4 },
	{ label: 'Roof', materials: 0, labor: 0 }
];
const ALLOWANCES = [{ label: 'Permits', amount: 2000 }];

test('each scope line adds materials and labor, and empty jobs are left out', () => {
	const bid = buildBid({ jobs: JOBS, laborIndex: 100, date: '2026-12-15' });
	assert.deepEqual(bid.lines, [
		{ name: 'Kitchens', material: 6000, labor: 4000, total: 10000 },
		{ name: 'Bathrooms', material: 2500, labor: 1500, total: 4000 }
	]);
	assert.equal(bid.subtotal, 14000);
});

test('the local labor index scales labor only', () => {
	const bid = buildBid({ jobs: JOBS, laborIndex: 120 });
	assert.deepEqual(bid.lines[0], { name: 'Kitchens', material: 6000, labor: 4800, total: 10800 });
	assert.equal(bid.laborIndex, 120);
	assert.equal(bid.laborAssumed, false);
});

test('a missing or unusable labor index falls back to 100', () => {
	for (const laborIndex of [undefined, null, '', 0, -5, 'abc']) {
		const bid = buildBid({ jobs: JOBS, laborIndex });
		assert.equal(bid.laborIndex, 100);
		assert.equal(bid.laborAssumed, true);
		assert.equal(bid.lines[0].labor, 4000);
	}
	assert.equal(resolveLaborIndex('', null, '85'), 85);
	assert.equal(resolveLaborIndex('', null), 100);
});

test('contingency defaults to 10 percent and can be changed or zeroed', () => {
	const base = { jobs: JOBS, allowances: ALLOWANCES, laborIndex: 100 };
	const standard = buildBid(base);
	assert.equal(standard.subtotal, 16000);
	assert.equal(standard.contingencyPercent, 10);
	assert.equal(standard.contingency, 1600);
	assert.equal(standard.total, 17600);

	const padded = buildBid({ ...base, contingencyPercent: '15' });
	assert.equal(padded.contingency, 2400);
	assert.equal(padded.total, 18400);

	const none = buildBid({ ...base, contingencyPercent: '0' });
	assert.equal(none.contingency, 0);
	assert.equal(none.total, 16000);

	assert.equal(resolveContingency(''), 10);
	assert.equal(resolveContingency(-3), 10);
});

test('permits and dumpsters count toward the subtotal but not materials or labor', () => {
	const bid = buildBid({ jobs: JOBS, allowances: ALLOWANCES, laborIndex: 100 });
	assert.deepEqual(bid.allowances, [{ name: 'Permits', amount: 2000 }]);
	assert.equal(bid.subtotal, 16000);
});

test('the address is trimmed and the date is kept', () => {
	const bid = buildBid({ jobs: JOBS, address: '  12 Elm St, Mesa, AZ  ', date: '2026-12-15' });
	assert.equal(bid.address, '12 Elm St, Mesa, AZ');
	assert.equal(bid.date, '2026-12-15');
});

test('the text version lists the property, date, lines and totals', () => {
	const text = bidAsText(
		buildBid({
			jobs: JOBS,
			allowances: ALLOWANCES,
			laborIndex: 90,
			address: '12 Elm St',
			date: '2026-12-15'
		})
	);
	assert.ok(text.includes('Property: 12 Elm St'));
	assert.ok(text.includes('December 15, 2026'));
	assert.ok(text.includes('Kitchens: materials $6,000, labor $3,600, total $9,600'));
	assert.ok(text.includes('Permits: $2,000'));
	assert.ok(text.includes('Contingency (10%): $1,545'));
	assert.ok(text.includes('Total: $16,995'));
	assert.ok(text.includes('Labor is 90% of the national average.'));
});
