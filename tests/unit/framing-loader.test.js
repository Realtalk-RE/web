import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blend, isPicture, pieceProgress } from '../../src/lib/components/FramingLoader/framing.js';
import { buildColumns } from '../../src/lib/home/feedChapters.js';
import { SAMPLE_MAKEOVER, makeoverCard } from '../../src/lib/home/feedCards.js';

test('pictures get a stud wall and text lines get a board', () => {
	assert.equal(isPicture({ height: 200 }), true);
	assert.equal(isPicture({ height: 12 }), false);
});

test('every piece is standing by the end of the intro and stays up', () => {
	for (const picture of [true, false]) {
		for (let index = 0; index < 6; index += 1) {
			assert.equal(pieceProgress(0, index, 6, picture), 0);
			assert.equal(pieceProgress(2.6, index, 6, picture), 1);
			assert.equal(pieceProgress(60, index, 6, picture), 1);
		}
	}
});

test('lumber blends two token colors', () => {
	assert.equal(blend('#000000', '#ffffff', 0), 'rgb(0, 0, 0)');
	assert.equal(blend('#000000', '#ffffff', 1), 'rgb(255, 255, 255)');
});

test('the before and after card shows the labeled example until a member has one', () => {
	assert.equal(makeoverCard(null).data, SAMPLE_MAKEOVER);
	assert.match(SAMPLE_MAKEOVER.meta, /example/i);
	assert.equal(makeoverCard({ id: '7' }).key, 'makeover:7');
	const columns = buildColumns({ makeover: makeoverCard(null) });
	assert.equal(columns.flat().filter((item) => item.kind === 'makeover').length, 1);
});
