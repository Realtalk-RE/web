import test from 'node:test';
import assert from 'node:assert/strict';
import {
	cleanShare,
	matching,
	messageProblem,
	previewOf,
	shareFromDeal,
	unreadIn
} from '../../src/lib/messages/model.js';

test('sharing a deal leaves out notes, contacts and the deal id', () => {
	const share = shareFromDeal({
		title: '12 Sample St',
		numbers: { price: 300000 },
		value: '$210/mo',
		valueLabel: 'Cash flow',
		notes: 'private',
		contact: { phone: '555' },
		href: '/analyze/cash-flow?price=300000&deal=abc'
	});
	assert.deepEqual(share, {
		kind: 'deal',
		title: '12 Sample St',
		sub: '$300,000',
		value: 'Cash flow $210/mo',
		image: '',
		href: '/analyze/cash-flow?price=300000'
	});
});

test('a shared card can only link to a calculator', () => {
	assert.equal(cleanShare({ kind: 'deal', title: 'A', href: 'https://bad.test' }).href, '');
	assert.equal(cleanShare({ kind: 'deal', title: 'A', image: 'javascript:1' }).image, '');
	assert.equal(cleanShare({ kind: 'other', title: 'A' }), null);
});

test('messages need words or a deal, and blocked chats never count as unread', () => {
	assert.match(messageProblem({ body: '  ' }), /Write a message/);
	assert.equal(messageProblem({ body: '', share: { title: 'A' } }), '');
	assert.match(messageProblem({ body: 'x'.repeat(2001) }), /2,000/);
	assert.equal(
		unreadIn([
			{ unread: 2, blocked: false },
			{ unread: 5, blocked: true }
		]),
		2
	);
	assert.equal(previewOf({ mine: true, body: 'Hi' }), 'You: Hi');
	const chats = [{ person: { displayName: 'Sample Agent', handle: 'sample_agent' } }];
	assert.equal(matching(chats, '@sample_a').length, 1);
});
