import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { mockPosts } = await import('../../src/lib/forums/mockFeed.js');
const { SAMPLE_CARDS, sampleDealCard } = await import('../../src/lib/forums/sampleDeals.js');
const { findCalculator } = await import('../../src/lib/calculators/index.js');
const { readCard } = await import('../../src/lib/vault/dealCard.js');
const { dealFacts } = await import('../../src/lib/vault/dealFacts.js');

const posts = mockPosts();
const homes = posts.filter((post) => post.embed?.kind === 'property');
const calculations = posts.filter((post) => post.embed?.kind === 'calculation');
const cards = calculations.filter((post) => post.embed.calculation.deal_address);
const receipts = calculations.filter((post) => !post.embed.calculation.deal_address);

test('the sample feed has homes, deal cards and receipts', () => {
	assert.ok(homes.length && cards.length && receipts.length);
	assert.ok(new Set(receipts.map((post) => post.embed.calculation.calculator)).size >= 5);
});

test('sample homes and deal cards show real photos, never drawings', () => {
	const photos = [
		...homes.map((post) => post.embed.property.image),
		...cards.map((post) => post.embed.calculation.deal_photo)
	];
	for (const photo of photos)
		assert.match(photo, /^https:\/\/images\.unsplash\.com\/photo-\d+-[0-9a-f]+\?/);
});

test('every sample with numbers says it is an example', () => {
	for (const post of [...homes, ...calculations]) assert.match(post.body, /^Example /);
	for (const post of homes) assert.match(post.embed.property.caption, /sample numbers/);
	for (const post of cards) assert.match(post.embed.calculation.deal_address, /^Example deal in /);
});

test('every sample receipt and card works out to a result', () => {
	for (const { embed } of calculations) {
		const { calculator, values } = readCard(embed.calculation);
		assert.equal(calculator, findCalculator(embed.calculation.calculator));
		assert.ok(Number.isFinite(calculator.run(values).value));
	}
	for (const deal of SAMPLE_CARDS) {
		const { calculator, values } = readCard(sampleDealCard(deal, 'Phoenix, AZ'));
		assert.ok(dealFacts(calculator, values).roi);
	}
});
