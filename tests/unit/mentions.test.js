import test from 'node:test';
import assert from 'node:assert/strict';
import { splitMentions } from '../../src/lib/components/PostCard/mentions.js';

const tagged = (text) =>
	splitMentions(text)
		.filter((part) => part.handle)
		.map((part) => part.handle);

test('tagged people are found and the words around them are kept', () => {
	const text = 'Thanks @Jo_Smith, and (@amy)!\n@lee.';
	assert.deepEqual(tagged(text), ['jo_smith', 'amy', 'lee']);
	assert.equal(
		splitMentions(text)
			.map((part) => part.text)
			.join(''),
		text
	);
});

test('emails, links and a lone @ are left alone', () => {
	assert.deepEqual(tagged('jo@site.com x.com/@jo @ 5% @@jo'), []);
	assert.deepEqual(splitMentions(''), []);
});
