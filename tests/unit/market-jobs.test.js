import { test } from 'node:test';
import assert from 'node:assert/strict';

const { jobMarket } = await import('../../src/lib/learn/markets/jobs.js');

test('job market names the biggest industries and who rents', () => {
	const text = jobMarket({
		name: 'Testville',
		industries: [
			{ name: 'Manufacturing', share: 12.7 },
			{ name: 'Education and health care', share: 27.3 },
			{ name: 'Transportation, warehousing and utilities', share: 10.1 },
			{ name: 'Retail', share: 5 }
		],
		metrics: { hourly_earnings: 30, job_growth_1y: 1.2, unemployment_rate: 3.5 },
		employers: [{ name: 'A', jobs: 600 }]
	});
	assert.match(
		text[0],
		/^The biggest industries in Testville are education and health care \(27% of jobs\)/
	);
	assert.match(text[0], /warehouse and delivery workers/);
	assert.ok(!text[0].includes('Retail'));
	assert.ok(text.some((p) => p.includes('hold up when the economy slows')));
	assert.ok(text.some((p) => p.startsWith('Average pay is $30.00 an hour')));
	assert.ok(text.some((p) => p.startsWith('One big employer is moving in')));
});

test('job market is empty without data', () => {
	assert.deepEqual(jobMarket({ name: 'Nowhere' }), []);
});
