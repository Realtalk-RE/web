import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sponsorFor } from '../../src/lib/sponsors.js';

const lender = { id: 'lender', topics: ['rates'] };
const anyTopic = { id: 'any', topics: [] };

test('a sponsor for the story topic wins', () => {
	assert.equal(sponsorFor('rates', [anyTopic, lender]), lender);
});

test('a sponsor with no topics fills in for other topics', () => {
	assert.equal(sponsorFor('local', [lender, anyTopic]), anyTopic);
});

test('no sponsors means no card', () => {
	assert.equal(sponsorFor('rates', []), null);
	assert.equal(sponsorFor('local', [lender]), null);
});
