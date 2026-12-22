import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BOOKS, MOVED_TABS, PARTNERS, SOCIALS } from '../../src/lib/podcasts/media.js';
import * as library from '../../src/lib/learn/library.js';

const text = JSON.stringify(library);

test('old media tab links lead to the pages that hold them now', () => {
	assert.deepEqual(MOVED_TABS, {
		books: '/learn?view=books',
		freebies: '/learn?view=freebies',
		partners: '/companies',
		social: '/podcasts#social'
	});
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
