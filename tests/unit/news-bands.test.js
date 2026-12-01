import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBands } from '../../src/lib/news/bands.js';

const items = (count) => Array.from({ length: count }, (_, i) => ({ id: i, image: 'x' }));
const kinds = (bands) => bands.map((band) => band.kind);

test('videos show even when there are no forum posts', () => {
	const bands = buildBands({ stories: items(8), videos: items(3) });
	assert.ok(kinds(bands).includes('clips'));
	assert.ok(!kinds(bands).includes('posts'));
});

test('videos show even when there are no stories', () => {
	const bands = buildBands({ videos: items(4) });
	assert.deepEqual(
		bands.filter((band) => band.kind === 'clips').map((band) => band.clips.length),
		[3, 1]
	);
});

test('every video and story appears once', () => {
	const bands = buildBands({ stories: items(14), videos: items(11), posts: items(9) });
	const count = (kind, key) =>
		bands.filter((band) => band.kind === kind).flatMap((band) => band[key]).length;
	assert.equal(count('stories', 'items'), 14);
	assert.equal(count('clips', 'clips'), 11);
});

test('nothing empty is placed in the feed', () => {
	assert.deepEqual(kinds(buildBands({ posts: items(2) })), ['markets']);
});

test('two video rows never sit next to each other', () => {
	const bands = buildBands({ stories: items(9), videos: items(20), posts: items(4) });
	const doubled = kinds(bands).some(
		(kind, i, all) =>
			kind === 'clips' && all[i + 1] === 'clips' && bands[i].href === bands[i + 1].href
	);
	assert.equal(doubled, false);
});
