import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanRecord, recordHref, recordSummary, RECORDS } from '../../src/lib/vault/records.js';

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

test('records read as one line on the card and link to what they point at', () => {
	assert.equal(
		recordSummary('preapproval', { amount: '350000', lender: 'Acme' }),
		'Pre-approved for $350,000 · Acme'
	);
	assert.equal(
		recordSummary('offer', { amount: '240000', date: '2026-12-18', status: 'Countered' }),
		'Offered $240,000 · Dec 18 · Countered'
	);
	const deal = { numbers: { price: '215000' } };
	assert.equal(
		recordSummary('appraisal', { amount: '220000' }, deal),
		'Appraised $220,000 · $5,000 over price'
	);
	assert.equal(
		recordSummary('appraisal', { amount: '210000' }, deal),
		'Appraised $210,000 · $5,000 under price'
	);
	assert.equal(
		recordSummary('tenant', { amount: '1900', date: '2027-02-01' }),
		'Leased at $1,900/mo · starts Feb 1'
	);
	assert.equal(recordHref('agent', { phone: '(555) 010-0100' }), 'tel:5550100100');
	assert.equal(recordHref('agent', { email: 'a@b.co', phone: '1' }), 'mailto:a%40b.co');
	assert.equal(recordHref('advertised', { link: 'https://zillow.com/x' }), 'https://zillow.com/x');
	assert.equal(recordHref('loan', { date: '2027-01-08' }), '');
});
