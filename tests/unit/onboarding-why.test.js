import test from 'node:test';
import assert from 'node:assert/strict';
import {
	EXPERIENCE,
	cleanGoals,
	goalsFor,
	isExperience,
	roleFor,
	whyFor
} from '../../src/lib/onboarding/why.js';
import { feedPrefsFor, goalFor, seedFeedPrefs } from '../../src/lib/onboarding/feedSeed.js';

const storage = () => {
	const data = new Map();
	return {
		getItem: (key) => data.get(key) ?? null,
		setItem: (key, value) => data.set(key, value),
		removeItem: (key) => data.delete(key)
	};
};

test('every experience tier has goals and a why with four points and a link', () => {
	for (const { id } of EXPERIENCE) {
		assert.ok(goalsFor(id).length >= 4);
		const why = whyFor(id);
		assert.equal(why.points.length, 4);
		assert.ok(why.cta.href.startsWith('/'));
	}
});

test('an unknown tier has no goals and no why', () => {
	assert.equal(isExperience('guru'), false);
	assert.deepEqual(goalsFor('guru'), []);
	assert.equal(whyFor('guru'), null);
});

test('goals are limited to the chosen tier and de-duplicated', () => {
	assert.deepEqual(cleanGoals('new', ['learn', 'learn', 'doors', 'nope']), ['learn']);
	assert.deepEqual(cleanGoals('expert', 'learn'), []);
});

test('newcomers become new members and everyone else investors', () => {
	assert.equal(roleFor('new'), 'new');
	assert.equal(roleFor('some'), 'investor');
	assert.equal(roleFor('expert'), 'investor');
});

const journey = (overrides) => ({
	experience: 'some',
	goals: [],
	location: '',
	investType: '',
	doors: '',
	timeline: '',
	...overrides
});

test('the feed starts with the markets and rates every investor needs', () => {
	const prefs = feedPrefsFor(journey({ experience: 'new' }), []);
	assert.deepEqual(prefs.news, ['market', 'rates', 'investing']);
	assert.deepEqual(prefs.tools, ['numbers']);
	assert.deepEqual(prefs.details, ['rents', 'rates', 'podcast']);
});

test('owners and experts get the portfolio card, policy news and forums', () => {
	const prefs = feedPrefsFor(
		journey({ experience: 'expert', doors: 'many', location: 'Phoenix, AZ' }),
		['phoenix-az']
	);
	assert.deepEqual(prefs.news, ['market', 'rates', 'policy', 'local']);
	assert.deepEqual(prefs.tools, ['portfolio']);
	assert.ok(prefs.details.includes('forums'));
});

test('the goal follows what they invest in', () => {
	assert.equal(goalFor('flipping'), 'fixrefi');
	assert.equal(goalFor('commercial'), 'appreciation');
	assert.equal(goalFor('single-family'), 'cashflow');
	assert.equal(goalFor(''), 'cashflow');
});

test('seeding keeps feed choices the member already made', () => {
	const store = storage();
	assert.equal(seedFeedPrefs(store, journey({}), []), true);
	const first = store.getItem('rt-feed-prefs');
	assert.equal(seedFeedPrefs(store, journey({ experience: 'expert' }), []), false);
	assert.equal(store.getItem('rt-feed-prefs'), first);
});

test('the journey is stored, cleaned and counts as an answer', async () => {
	globalThis.localStorage = storage();
	const member = await import('../../src/lib/member.js');
	assert.equal(member.hasMemberAnswers(), false);
	member.saveJourney({
		experience: 'some',
		goals: ['next', 'doors', 'track'],
		location: '  Phoenix, AZ ',
		investType: 'other',
		otherType: 'Parking lots',
		doors: 'few',
		budget: '300-600',
		timeline: 'soon'
	});
	assert.deepEqual(member.readJourney(), {
		experience: 'some',
		goals: ['next', 'track'],
		location: 'Phoenix, AZ',
		investType: 'other',
		otherType: 'Parking lots',
		doors: 'few',
		budget: '300-600',
		timeline: 'soon'
	});
	assert.equal(member.hasMemberAnswers(), true);
	member.saveJourney({ experience: 'bad', goals: ['next'] });
	assert.equal(member.readJourney().experience, '');
	assert.equal(member.readJourney().investType, '');
	delete globalThis.localStorage;
});
