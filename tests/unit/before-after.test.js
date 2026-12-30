import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { buildColumns } from '../../src/lib/home/feedChapters.js';
import { SAMPLE_MAKEOVER, makeoverCard } from '../../src/lib/home/feedCards.js';

test('the before and after card shows a real house with its credit until a member has one', () => {
	assert.equal(makeoverCard(null).data, SAMPLE_MAKEOVER);
	assert.match(SAMPLE_MAKEOVER.meta, /same house.*National Park Service/);
	for (const photo of [SAMPLE_MAKEOVER.before, SAMPLE_MAKEOVER.after])
		assert.ok(existsSync(new URL(`../../static${photo}`, import.meta.url)));
	assert.equal(makeoverCard({ id: '7' }).key, 'makeover:7');
	const columns = buildColumns({ makeover: makeoverCard(null) });
	assert.equal(columns.flat().filter((item) => item.kind === 'makeover').length, 1);
});
