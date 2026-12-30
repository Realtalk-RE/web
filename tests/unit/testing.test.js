import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU, MENU_EXTRAS, SECTIONS } from '../../src/lib/nav.js';
import { switchedOn } from '../../src/lib/testing/switch.js';
import {
	TEST_FEATURES,
	countMarks,
	nextToTest,
	resultsMessage
} from '../../src/lib/testing/features.js';
import { cleanDetails, describeSpot, noteText } from '../../src/lib/testing/note.js';

test('testing is on only when the variable says so', () => {
	for (const value of ['on', 'ON', ' true ', '1', 'yes']) assert.ok(switchedOn(value), value);
	for (const value of [undefined, '', 'off', 'false', '0', 'no'])
		assert.ok(!switchedOn(value), String(value));
});

test('every menu page and tab is on the test list once, with something to try', () => {
	const hrefs = TEST_FEATURES.map(({ href }) => href);
	assert.equal(new Set(hrefs).size, hrefs.length);
	const wanted = [...MENU.flatMap(({ items }) => items), ...MENU_EXTRAS, ...SECTIONS];
	for (const { href } of wanted) assert.ok(hrefs.includes(href), href);
	for (const { label, task } of TEST_FEATURES) assert.ok(task, label);
});

test('marks add up, and the next feature is the first one not tried', () => {
	const [first, second, third] = TEST_FEATURES;
	const marks = { [first.href]: 'works', [second.href]: 'broken', '/gone': 'works' };
	assert.deepEqual(countMarks(marks), { works: 1, broken: 1, left: TEST_FEATURES.length - 2 });
	assert.equal(nextToTest(marks), third);
	assert.match(
		resultsMessage(marks),
		new RegExp(`Broken: ${second.label}\nWorking: ${first.label}`)
	);
});

test('full results fit in one message', () => {
	const marks = Object.fromEntries(TEST_FEATURES.map(({ href }) => [href, 'broken']));
	assert.equal(nextToTest(marks), undefined);
	assert.ok(resultsMessage(marks).length < 6000);
});

test('a comment reads clearly and skips what was not given', () => {
	const details = cleanDetails({
		kind: 'broken',
		page: '/deals',
		spot: ' Mark\n done ',
		fix: 'Save it'
	});
	const text = noteText({ message: 'It forgot', email: '', ...details });
	assert.match(text, /^RealTalk feedback · Broken\nIt forgot/);
	assert.match(text, /How to fix it: Save it/);
	assert.match(text, /Spot: Mark done/);
	assert.doesNotMatch(text, /Screen/);
});

test('details are cut to size and unknown kinds are dropped', () => {
	const details = cleanDetails({ kind: 'nope', page: 'x'.repeat(500), fix: 'y'.repeat(5000) });
	assert.equal(details.kind, '');
	assert.equal(details.page.length, 200);
	assert.equal(details.fix.length, 1000);
	assert.equal(cleanDetails(null).page, '');
});

test('the spot is named by its label, then its words', () => {
	const element = (attributes, textContent = '') => ({
		closest() {
			return this;
		},
		getAttribute: (name) => attributes[name] ?? null,
		textContent
	});
	assert.equal(describeSpot(element({ 'aria-label': 'Close' }, 'x')), 'Close');
	assert.equal(describeSpot(element({}, '  Add\n a deal ')), 'Add a deal');
	assert.equal(describeSpot({ closest: () => null }), '');
});
