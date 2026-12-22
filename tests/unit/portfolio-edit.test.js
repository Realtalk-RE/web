import test from 'node:test';
import assert from 'node:assert/strict';
import { editPath, editStep, returnPath } from '../../src/lib/portfolio/edit.js';

const properties = [{ id: 'a' }, { id: 'b' }];
const step = (changes) =>
	editStep({ requested: 'a', handled: '', loaded: true, properties, ...changes });

test('an edit link opens the form once the properties load', () => {
	assert.equal(step({ loaded: false, properties: [] }), 'wait');
	assert.equal(step({}), 'open');
});

test('an edit link that was already opened never opens again', () => {
	assert.equal(step({ handled: 'a' }), 'wait');
	assert.equal(step({ handled: 'a', properties: [...properties] }), 'wait');
});

test('a second edit link opens the second property', () => {
	assert.equal(step({ requested: 'b', handled: 'a' }), 'open');
});

test('leaving the edit link closes the form it opened', () => {
	assert.equal(step({ requested: '', handled: 'a' }), 'close');
});

test('a page without an edit link leaves a hand opened form alone', () => {
	assert.equal(step({ requested: '', handled: '' }), 'wait');
});

test('an edit link to a deleted property is reported as missing', () => {
	assert.equal(step({ requested: 'gone' }), 'missing');
	assert.equal(step({ requested: 'gone', properties: [] }), 'missing');
});

test('editing from a door returns to that door', () => {
	const url = new URL(editPath('a', { from: 'door' }), 'http://x.test');
	assert.equal(returnPath(url.searchParams), '/doors/a');
});

test('editing from anywhere else stays on the portfolio', () => {
	assert.equal(returnPath(new URL(editPath('a'), 'http://x.test').searchParams), '');
	assert.equal(returnPath(new URLSearchParams('from=door')), '');
});

test('ids are escaped in edit and return paths', () => {
	const url = new URL(editPath('a/b&c', { from: 'door', field: 'value' }), 'http://x.test');
	assert.equal(url.pathname, '/me/profile');
	assert.equal(url.searchParams.get('tab'), 'doors');
	assert.equal(url.searchParams.get('edit'), 'a/b&c');
	assert.equal(url.searchParams.get('field'), 'value');
	assert.equal(returnPath(url.searchParams), '/doors/a%2Fb%26c');
});
