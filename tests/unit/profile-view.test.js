import assert from 'node:assert/strict';
import test from 'node:test';
import {
	postsMatching,
	profileTabsFor,
	reviewAge,
	reviewSources,
	toTrade
} from '../../src/lib/forums/profileView.js';

const NOW = Date.parse('2026-12-30T12:00:00Z');
const ids = (profile) => profileTabsFor(profile).map((tab) => tab.id);

test('a member with no trade details keeps every tab', () => {
	const profile = toTrade({ handle: 'sam' });
	assert.equal(profile.business, null);
	assert.deepEqual(ids(profile), ['posts', 'replies', 'articles', 'doors', 'town', 'about']);
});

test('a professional leads with what they help with and their business', () => {
	const profile = toTrade({ helps_with: ['Duplexes'], business: { name: 'Front Door Homes' } });
	assert.deepEqual(ids(profile), ['helps', 'business', 'posts', 'about']);
	assert.deepEqual(ids(toTrade({ helps_with: ['Duplexes'] })), ['helps', 'posts', 'about']);
});

test('review ages read in whole units', () => {
	assert.equal(reviewAge('2026-12-30T08:00:00Z', NOW), 'Today');
	assert.equal(reviewAge('2026-12-29T08:00:00Z', NOW), '1 day ago');
	assert.equal(reviewAge('2026-12-22T08:00:00Z', NOW), '1 week ago');
	assert.equal(reviewAge('2026-10-20T08:00:00Z', NOW), '2 months ago');
	assert.equal(reviewAge('2024-10-20T08:00:00Z', NOW), '2 years ago');
});

test('only sources with reviews are offered', () => {
	const review = { id: '1', name: 'Priya', body: 'Honest', created_at: '2026-12-22T08:00:00Z' };
	const profile = {
		handle: 'dana',
		displayName: 'Dana',
		...toTrade({ rating: 4.9, reviews: [review], business: { name: 'Front Door Homes' } })
	};
	assert.deepEqual(
		reviewSources(profile).map((source) => source.label),
		['Dana']
	);
});

test('post search ignores case and blank words', () => {
	const posts = [{ body: 'Duplex in Mesa' }, { body: 'Rates fell' }];
	assert.equal(postsMatching(posts, 'DUPLEX').length, 1);
	assert.equal(postsMatching(posts, '  ').length, 2);
});
