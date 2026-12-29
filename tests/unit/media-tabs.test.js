import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOOKS, MEDIA_TABS, PARTNERS, SOCIALS, mediaTab } from '../../src/lib/podcasts/media.js';
import * as library from '../../src/lib/learn/library.js';

const text = JSON.stringify(library);

test('the media tabs run in order and unknown tabs open Podcasts', () => {
	assert.deepEqual(
		MEDIA_TABS.map((tab) => tab.label),
		['Podcasts', 'Books', 'Freebies', 'Social media', 'Partners']
	);
	assert.equal(mediaTab('books'), 'books');
	assert.equal(mediaTab('nope'), 'podcasts');
	assert.equal(mediaTab(null), 'podcasts');
});

test('books and social links match the Learn library', () => {
	for (const book of BOOKS)
		assert.ok(text.includes(`"id":"${book.id}","name":"${book.name}"`), book.name);
	for (const social of SOCIALS) assert.ok(text.includes(social.href), social.name);
});

test('partner logos and book covers exist', () => {
	for (const { logo, name } of PARTNERS) assert.ok(existsSync(`static${logo}`), name);
	for (const { cover, name } of BOOKS) if (cover) assert.ok(existsSync(`static${cover}`), name);
});
