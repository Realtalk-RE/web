import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanRecord, recordFields, RECORDS } from '../../src/lib/vault/records.js';

test('every Offer, Escrow and Post closing step but the vault one keeps a record', () => {
	for (const id of [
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
	]) {
		assert.ok(RECORDS[id], id);
	}
	assert.equal(RECORDS.vault, undefined);
});

test('a record keeps only clean values and links get https', () => {
	assert.deepEqual(
		cleanRecord('preapproval', { lender: ' Acme ', amount: '350000', link: 'example.com/letter' }),
		{
			lender: 'Acme',
			amount: '350000',
			link: 'https://example.com/letter'
		}
	);
	assert.deepEqual(cleanRecord('offer', { amount: '200000', status: 'Maybe', date: 'soon' }), {
		amount: '200000'
	});
	assert.equal(cleanRecord('offer', {}), null);
	assert.equal(cleanRecord('advertised', { link: 'javascript:alert(1)' }), null);
});

test('every field of a record shows its value, or says it is missing', () => {
	assert.deepEqual(recordFields('offer', { amount: '240000', date: '2026-12-18' }), [
		{ label: 'Offer price', value: '$240,000' },
		{ label: 'Date sent', value: 'Dec 18' },
		{ label: 'Status', value: 'Not added', empty: true }
	]);
	assert.equal(recordFields('agent', { phone: '(555) 010-0100' })[1].href, 'tel:5550100100');
	assert.equal(recordFields('agent', { email: 'a@b.co' })[2].href, 'mailto:a%40b.co');
	assert.equal(
		recordFields('advertised', { link: 'https://zillow.com/x' })[1].href,
		'https://zillow.com/x'
	);
	assert.deepEqual(recordFields('vault', null), []);
});
