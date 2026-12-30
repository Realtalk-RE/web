import { test } from 'node:test';
import assert from 'node:assert/strict';
import { threadDescription, threadTitle, worthIndexing } from '../../src/lib/seo/thread.js';
import { articleData, isoDay } from '../../src/lib/seo/structuredData.js';

const titled = (body) => threadTitle({ body, handle: 'sofia' });

test('a thread is titled by its question, then its first line, then its author', () => {
	assert.equal(
		titled('Hi all. Is 7.5% too high for a rental? Thanks'),
		'Is 7.5% too high for a rental?'
	);
	assert.equal(titled('Closed today! So happy.'), 'Closed today!');
	assert.equal(titled('Under contract in Mesa'), 'Under contract in Mesa');
	assert.equal(titled('https://example.test/deal'), 'Post by sofia');
	assert.equal(titled(''), 'Post by sofia');
	assert.equal(titled('…'), '…');
});

test('long threads are cut between words', () => {
	const title = titled('word '.repeat(60));
	assert.ok(title.length <= 71);
	assert.match(title, /word…$/);
	assert.ok(threadDescription({ body: 'word '.repeat(60), handle: 'x' }).length <= 161);
});

test('only top-level threads with an answer are worth indexing', () => {
	assert.equal(worthIndexing({ parentId: '', articleId: '', comments: 1 }), true);
	assert.equal(worthIndexing({ parentId: '', articleId: '', comments: 0 }), false);
	assert.equal(worthIndexing({ parentId: 'a', articleId: '', comments: 2 }), false);
	assert.equal(worthIndexing({ parentId: '', articleId: 'a', comments: 2 }), false);
});

test('a metered story says which part is paid', () => {
	const story = { href: '/news/a', headline: 'A', date: 'Dec 10, 2026', author: 'RealTalk Staff' };
	const paid = articleData(story, { free: false });
	assert.equal(paid.isAccessibleForFree, false);
	assert.equal(paid.hasPart.cssSelector, '.story__sheet');
	assert.equal(articleData(story, { free: true }).hasPart, undefined);
	assert.equal(isoDay('not a date'), undefined);
});
