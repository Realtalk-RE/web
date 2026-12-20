import test from 'node:test';
import assert from 'node:assert/strict';
import {
	cityState,
	dealCalculation,
	dealProperty,
	withoutDeal
} from '../../src/lib/forums/dealEmbed.js';

const deal = {
	kind: 'property',
	title: '18 Cedar Ln, Lakeland, FL 33801',
	image: 'https://photos.example.com/cedar.jpg',
	numbers: { price: 215000, rent: 1850, down: '', rate: null, term: undefined },
	details: { bedrooms: 3, bathrooms: 2, squareFeet: 1300 }
};

test('a dropped deal carries its property inside the receipt', () => {
	const calculation = dealCalculation(deal);
	assert.deepEqual(withoutDeal(calculation), {
		calculator: 'cash-flow',
		price: '215000',
		rent: '1850'
	});
	assert.deepEqual(dealProperty(calculation), {
		image: 'https://photos.example.com/cedar.jpg',
		imageAlt: deal.title,
		near: deal.title,
		price: 215000,
		rent: 1850,
		costs: 1696,
		cashFlow: 154,
		specs: '3 bd · 2 ba · 1,300 sqft · Lakeland, FL',
		caption: deal.title,
		sourcesHref: '/analyze/cash-flow?price=215000&rent=1850&from=result'
	});
});

test('plain receipts and local photos stay out of the property card', () => {
	assert.equal(dealProperty({ calculator: 'cash-flow', price: '100000' }), null);
	const local = dealCalculation({ ...deal, image: 'data:image/png;base64,AAAA', details: null });
	assert.equal(dealProperty(local).image, '');
	assert.equal(dealProperty(local).specs, 'Lakeland, FL');
});

test('city and state come from the address', () => {
	assert.equal(cityState('18 Cedar Ln, Lakeland, FL 33801'), 'Lakeland, FL');
	assert.equal(cityState('5 Main St, Apt 2, Tampa, FL'), 'Tampa, FL');
	assert.equal(cityState('Cash flow'), '');
});
