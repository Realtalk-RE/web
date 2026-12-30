import test from 'node:test';
import assert from 'node:assert/strict';
import { helperFor, questionTo } from '../../src/lib/vault/helpers.js';
import { resolveCity } from '../../src/lib/connect/cities.js';

const NEEDS_SOMEONE = [
	'repairs',
	'preapproval',
	'agent',
	'offer',
	'inspection',
	'appraisal',
	'loan',
	'insurance',
	'walkthrough',
	'rehab-done',
	'advertised',
	'tenant'
];

test('every step that needs someone says who can help and has a question ready', () => {
	for (const id of NEEDS_SOMEONE) {
		const helper = helperFor(id, resolveCity('Cleveland, OH'));
		assert.match(helper.title, /^Find an? (agent|lender|contractor|property manager)$/);
		assert.match(helper.question, / in Cleveland/, id);
	}
	assert.equal(helperFor('numbers', null), null);
});

test('a question names the person it is for and reads well without a city', () => {
	const { question } = helperFor('repairs', null);
	assert.ok(question.startsWith('I’m looking at a house. '));
	assert.equal(questionTo({ handle: 'ana_builds' }, question), `@ana_builds ${question}`);
	assert.equal(questionTo(null, question), question);
});
