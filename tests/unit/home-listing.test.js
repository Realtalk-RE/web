import test from 'node:test';
import assert from 'node:assert/strict';
import { zillowLink } from '../../src/lib/components/AddPropertyForm/zillowLink.js';

test('only a page on zillow.com counts as a Zillow link', () => {
	const page = 'https://www.zillow.com/homedetails/12-Main-St-Mesa-AZ-85201/1_zpid/';
	assert.equal(zillowLink(`  ${page} `), page);
	for (const text of [
		undefined,
		'',
		'12 Main St, Mesa, AZ',
		'https://www.zillow.com/',
		'http://www.zillow.com/homedetails/1',
		'https://user:pw@zillow.com/homedetails/1',
		'https://www.redfin.com/AZ/Mesa/12-Main-St-85201/home/1',
		'https://zillow.com.evil.example.com/homedetails/1',
		'https://evilzillow.com/homedetails/1'
	]) {
		assert.equal(zillowLink(text), '', String(text));
	}
});
