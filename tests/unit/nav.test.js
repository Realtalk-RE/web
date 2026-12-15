import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SECTIONS, activeSection } from '../../src/lib/nav.js';

const iconSource = fs.readFileSync(
	new URL('../../src/lib/components/Icon/Icon.svelte', import.meta.url),
	'utf8'
);

test('every tab lights up on its own address', () => {
	for (const { id, href } of SECTIONS) assert.equal(activeSection(href), id, href);
});

test('every tab has its own icon from the icon set', () => {
	const icons = SECTIONS.map((section) => section.icon);
	assert.equal(new Set(icons).size, icons.length);
	for (const icon of icons) {
		assert.match(iconSource, new RegExp(`^\\s*'?${icon}'?: '`, 'm'), icon);
	}
});

test('inner pages light up the tab they belong to', () => {
	assert.equal(activeSection('/news/some-story'), 'feed');
	assert.equal(activeSection('/topics/rates'), 'feed');
	assert.equal(activeSection('/analyze/cash-flow'), 'analyze');
	assert.equal(activeSection('/doors/12'), 'doors');
});

test('pages outside the tabs light up nothing', () => {
	assert.equal(activeSection('/mentorship'), '');
	assert.equal(activeSection('/membership'), '');
	assert.equal(activeSection('/guides'), '');
	assert.equal(activeSection('/me/profile'), '');
	assert.equal(activeSection('/search'), '');
});
