import test from 'node:test';
import assert from 'node:assert/strict';
import { upcomingWebinars } from '../../src/lib/webinars.js';

test('upcoming webinars drop past ones and run soonest first', () => {
	const now = Date.parse('2026-12-18T12:00:00Z');
	const list = [
		{ id: 'b', startsAt: '2027-01-10T18:00:00Z' },
		{ id: 'past', startsAt: '2026-12-01T18:00:00Z' },
		{ id: 'a', startsAt: '2026-12-20T18:00:00Z' }
	];
	assert.deepEqual(
		upcomingWebinars(now, list).map((w) => w.id),
		['a', 'b']
	);
	assert.deepEqual(upcomingWebinars(now), []);
});
