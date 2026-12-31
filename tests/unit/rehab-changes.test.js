import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';
import { buildBid } from '../../src/lib/calculators/rehabBid.js';
import { forgetSection, readChanges, setChange } from '../../src/lib/calculators/rehabChanges.js';

const rehab = findCalculator('rehab');
const base = { zip: '', labor: '', contingency: '', sections: 'kitchen,baths,roof' };
const figures = (values) => rehab.figures({ ...base, ...values });
const close = (a, b) => assert.ok(Math.abs(a - b) < 1.5, `${a} vs ${b}`);
const sum = (parts) => parts.reduce((t, p) => t + p.estimate, 0);

test('the parts add up to the budget before the cushion', () => {
	const f = figures({});
	close(sum(f.parts), f.subtotal);
	close(f.total, f.subtotal * 1.1);
});

test('a part left off drops out of the total, the receipt and its permit', () => {
	const all = figures({});
	const off = figures({ changes: 'roof:off' });
	close(off.total, figures({ sections: 'kitchen,baths' }).total);
	assert.ok(off.total < all.total);
	assert.ok(!JSON.stringify(rehab.receipt({ ...base, changes: 'roof:off' })).includes('Roof'));
	assert.ok(!rehab.plain({ ...base, changes: 'roof:off' }).includes('roof'));
	assert.equal(off.parts.find((p) => p.id === 'roof').change, 'off');
});

test('a typed price is the whole price, with no overhead added again', () => {
	const all = figures({ labor: '80' });
	const typed = figures({ labor: '80', changes: 'kitchen:30000' });
	const kitchen = all.parts.find((p) => p.id === 'kitchen').estimate;
	close(typed.subtotal, all.subtotal - kitchen + 30000);
	const receipt = rehab.receipt({ ...base, changes: 'kitchen:30000' });
	const yours = receipt.groups.find((g) => g.label === 'Your prices');
	assert.equal(yours.lines[0].amount, 30000);
	const national = figures({ changes: 'kitchen:30000' });
	const bid = buildBid({
		jobs: national.jobs,
		allowances: national.extras,
		laborIndex: 80,
		overheadPercent: national.overheadPct
	});
	close(bid.total / 10, typed.total / 10);
});

test('changes survive a link and are forgotten with their part', () => {
	assert.deepEqual(readChanges('kitchen:off,baths:900,<b>:1,roof:-5'), {
		kitchen: 'off',
		baths: 900
	});
	assert.equal(setChange('kitchen:off', 'kitchen', ''), '');
	assert.equal(forgetSection('fence:off,roof:off,spaceBath:5', 'backyard'), 'roof:off,spaceBath:5');
	assert.equal(forgetSection('fence:off,spaceBath:5', 'space'), 'fence:off');
});
