import test from 'node:test';
import assert from 'node:assert/strict';
import { errorMessage } from '../../src/lib/portfolio/errors.js';

test('an offline load says what failed and what to do', () => {
	assert.equal(
		errorMessage('list', 0),
		'Couldn’t load your doors. Check your connection and try again.'
	);
});

test('a server failure names the action and the status', () => {
	assert.equal(
		errorMessage('property', 500, 'something went wrong'),
		'Couldn’t load this property. The server returned error 500. Try again.'
	);
	assert.equal(
		errorMessage('delete', 502),
		'Couldn’t delete this property. The server returned error 502. Try again.'
	);
});

test('an expired session asks the member to sign in', () => {
	assert.equal(
		errorMessage('save', 401, 'authentication required'),
		'Couldn’t save this property. Your session ended. Sign in again.'
	);
});

test('saving or deleting a property that is gone says so', () => {
	const gone = 'This property is no longer in your doors.';
	assert.equal(errorMessage('save', 404, 'not found'), gone);
	assert.equal(errorMessage('delete', 404, 'not found'), gone);
});

test('a missing list endpoint is not described as a deleted property', () => {
	assert.match(errorMessage('list', 404, 'not found'), /error 404/);
});

test('validation errors read as sentences in the form vocabulary', () => {
	assert.equal(
		errorMessage('save', 400, 'invalid property: units must be 1 to 1000'),
		'Doors must be 1 to 1000.'
	);
	assert.equal(
		errorMessage('save', 400, 'invalid property: monthly expenses must be 0 to 10000000'),
		'Other costs must be 0 to 10000000.'
	);
	assert.equal(
		errorMessage('save', 400, 'invalid property: purchased_on must be a date like 2024-03-12'),
		'Purchase date must be a date like 2024-03-12.'
	);
	assert.equal(
		errorMessage('save', 400, 'invalid property: current value must be 0 to 1000000000'),
		'Value today must be 0 to 1000000000.'
	);
});

test('a rejected request with no detail still names the action', () => {
	assert.match(errorMessage('save', 400), /Couldn’t save this property.*400/);
});

test('rate limits say to wait', () => {
	assert.equal(
		errorMessage('save', 429),
		'Couldn’t save this property. Too many requests. Wait a minute, then try again.'
	);
});

test('an unreadable success response is reported, not treated as empty', () => {
	assert.equal(
		errorMessage('list', 200),
		'Couldn’t load your doors. The server’s reply couldn’t be read. Try again.'
	);
});
