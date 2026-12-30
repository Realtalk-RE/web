import { test } from 'node:test';
import assert from 'node:assert/strict';

const { sortPost } = await import('../../src/lib/forums/sortPost.js');

const WORDS = {
	'short-term': [
		'My Airbnb sat empty in March.',
		'Is a mid-term rental to travel nurses worth it?',
		'Thinking about turning my duplex into an STR.'
	],
	fixers: [
		'Vacant 3-bed, full rehab, $96,000. Be honest.',
		'Would you flip this one?',
		'First BRRRR is done and the ARV came in high.',
		'Flipping a fourplex. Am I crazy?'
	],
	land: [
		'Found 5 acres outside Phoenix.',
		'How do I get a loan for raw land?',
		'Has anyone tried land flipping?',
		'Is new construction cheaper right now?'
	],
	multifamily: [
		'Looking at a fourplex near the college.',
		'We closed on a 12-unit building.',
		'House hacking a triplex with 3.5% down.'
	],
	'single-family': [
		'Would you take this one or wait for spring?',
		'My landlord raised the rent and it cost a lot.',
		'On the flip side, rates fell.',
		'Any tips to land a deal in this market?',
		'Short-term capital gains hurt this year.',
		''
	]
};

for (const [category, posts] of Object.entries(WORDS))
	for (const body of posts)
		test(`"${body}" goes in ${category}`, () => assert.equal(sortPost({ body }), category));

test('the property decides when the words do not', () => {
	const body = 'Would you buy it?';
	assert.equal(sortPost({ body, listing: { propertyType: 'Land', units: 0 } }), 'land');
	assert.equal(sortPost({ body, listing: { propertyType: 'Multi-Family' } }), 'multifamily');
	assert.equal(sortPost({ body, listing: { propertyType: 'Condo', units: 1 } }), 'single-family');
});

test('what the member plans to do beats the kind of building', () => {
	const listing = { propertyType: 'Multi-Family', units: 4 };
	assert.equal(sortPost({ body: 'Airbnb all of it?', listing }), 'short-term');
	assert.equal(sortPost({ body: 'Full renovation, then sell.', listing }), 'fixers');
});

test('replies in the thread, vote options and the calculator count too', () => {
	assert.equal(sortPost({ body: 'Update', thread: ['The rehab is done.'] }), 'fixers');
	assert.equal(sortPost({ body: '', poll: { options: ['Airbnb', 'Long lease'] } }), 'short-term');
	assert.equal(sortPost({ body: 'Thoughts?', calculator: 'short-term' }), 'short-term');
});
