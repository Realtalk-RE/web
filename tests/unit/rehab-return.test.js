import test from 'node:test';
import assert from 'node:assert/strict';
import {
	backHref,
	dealFor,
	rehabHref,
	returnedRehab
} from '../../src/lib/calculators/rehabReturn.js';

const url = (path) => new URL(path, 'https://realtalk.test');

test('Flip and BRRRR open the Rehab estimator for their deal', () => {
	assert.equal(rehabHref('flip'), '/analyze/rehab?for=flip');
	assert.deepEqual(dealFor(url(rehabHref('brrrr'))), { id: 'brrrr', name: 'BRRRR' });
	assert.equal(dealFor(url('/analyze/rehab?for=cash-flow')), null);
	assert.equal(dealFor(url('/analyze/rehab')), null);
});

test('the way back carries the rounded budget onto the deal’s method', () => {
	const deal = { id: 'flip', name: 'Flip' };
	const back = url(backHref(deal, 57143.6));
	assert.equal(back.pathname, '/analyze/cash-flow');
	assert.equal(back.searchParams.get('method'), 'flip');
	assert.equal(returnedRehab(back), '57144');
	assert.equal(backHref(deal, 0), '/analyze/cash-flow?method=flip');
});

test('only a whole number from the Rehab estimator fills the rehab box', () => {
	assert.equal(returnedRehab(url('/analyze/cash-flow?method=flip&rehab=500')), '');
	assert.equal(returnedRehab(url('/analyze/cash-flow?from=rehab&rehab=abc')), '');
	assert.equal(returnedRehab(url('/analyze/cash-flow?from=rehab&rehab=42000')), '42000');
});

test('the Rehab estimator opens with the deal’s ZIP code and house facts', () => {
	const href = url(
		rehabHref(
			'flip',
			{ sqft: '1850', beds: '3', homeBaths: '2.5', price: '300000' },
			'12 Elm St, Austin, TX 78704'
		)
	);
	assert.equal(href.searchParams.get('for'), 'flip');
	assert.equal(href.searchParams.get('zip'), '78704');
	assert.equal(href.searchParams.get('sqft'), '1850');
	assert.equal(href.searchParams.get('beds'), '3');
	assert.equal(href.searchParams.get('homeBaths'), '2.5');
	assert.equal(href.searchParams.has('price'), false);
});
