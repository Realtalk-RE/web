import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildColumns } from '../../src/lib/home/feedChapters.js';
import { SAMPLE_MAKEOVER, makeoverCard } from '../../src/lib/home/feedCards.js';

test('the before and after card shows the labeled example until a member has one', () => {
	assert.equal(makeoverCard(null).data, SAMPLE_MAKEOVER);
	assert.match(SAMPLE_MAKEOVER.meta, /example/i);
	assert.equal(makeoverCard({ id: '7' }).key, 'makeover:7');
	const columns = buildColumns({ makeover: makeoverCard(null) });
	assert.equal(columns.flat().filter((item) => item.kind === 'makeover').length, 1);
});
