import test from 'node:test';
import assert from 'node:assert/strict';
import { daysOut, stamp, unreadMark } from '../../src/lib/vault/reminderTimes.js';

test('quick reminders land at 9 in the morning', () => {
	assert.equal(stamp(daysOut(3, new Date(2026, 11, 30, 17, 45))), '2027-01-02T09:00');
});

test('the profile picture mark counts to nine and hides at zero', () => {
	assert.deepEqual([0, 1, 9, 12].map(unreadMark), ['', '1', '9', '9+']);
});
