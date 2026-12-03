import test from 'node:test';
import assert from 'node:assert/strict';
import { errorMessage, toSaveBody, toSaved } from '../../src/lib/wishlist/format.js';

test('a saved home maps the server fields onto the page fields', () => {
	assert.deepEqual(
		toSaved({
			listing_id: 'a',
			market: 'PHX',
			title: '12 Elm St',
			specs: '3 bd',
			image: 'https://x/y.jpg',
			price: 425000,
			saved_at: '2026-12-03T09:00:00Z'
		}),
		{
			id: 'a',
			market: 'PHX',
			title: '12 Elm St',
			specs: '3 bd',
			image: 'https://x/y.jpg',
			price: 425000,
			savedAt: '2026-12-03T09:00:00Z'
		}
	);
});

test('the save body trims to what the server accepts and rounds the price', () => {
	const body = toSaveBody('PHX', {
		title: 'a'.repeat(300),
		specs: 'b'.repeat(300),
		image: 'c'.repeat(3000),
		price: 399999.6
	});
	assert.equal(body.title.length, 200);
	assert.equal(body.specs.length, 120);
	assert.equal(body.image, '');
	assert.equal(body.price, 400000);
});

test('a home with no photo saves with an empty image', () => {
	assert.equal(toSaveBody('AUS', { price: 1 }).image, '');
});

test('a full wishlist tells the member what to do', () => {
	assert.equal(errorMessage('save', 409), 'Your wishlist is full. Remove a home to save another.');
});

test('an offline save says what failed and what to do', () => {
	assert.equal(
		errorMessage('save', 0),
		'Couldn’t save this home. Check your connection and try again.'
	);
});

test('an expired session asks the member to sign in', () => {
	assert.equal(errorMessage('list', 401), 'Your session ended. Sign in again.');
});
