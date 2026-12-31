import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOKS } from '../../src/lib/podcasts/media.js';
import { bookPages } from '../../src/lib/podcasts/bookPages.js';

test('every book on the shelf opens to pages with words on them', () => {
	for (const { id, name } of BOOKS) {
		const pages = bookPages(id);
		assert.ok(pages.length > 1, name);
		for (const page of pages) assert.ok(page.text || page.points.length, `${name}: ${page.title}`);
	}
	assert.deepEqual(bookPages('nope'), []);
});
