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

test('the journey is stored, cleaned and counts as an answer', async () => {
	globalThis.localStorage = storage();
	const member = await import('../../src/lib/member.js');
	assert.equal(member.hasMemberAnswers(), false);
	member.saveJourney({ experience: 'some', goals: ['next', 'doors', 'track'] });
	assert.deepEqual(member.readJourney(), { experience: 'some', goals: ['next', 'track'] });
	assert.equal(member.hasMemberAnswers(), true);
	member.saveJourney({ experience: 'bad', goals: ['next'] });
	assert.deepEqual(member.readJourney(), { experience: '', goals: [] });
	delete globalThis.localStorage;
});
