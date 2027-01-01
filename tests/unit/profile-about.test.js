import test from 'node:test';
import assert from 'node:assert/strict';
import {
	aboutProblem,
	cleanAbout,
	emptyAbout,
	saysSomething,
	startingDraft
} from '../../src/lib/profile/about.js';
import { inCommon, isNewMember, membersNear, peopleToMeet } from '../../src/lib/profile/near.js';
import { picksFor } from '../../src/lib/profile/picks.js';

test('a member has to say whether they work in real estate', () => {
	const draft = startingDraft(emptyAbout());
	assert.match(aboutProblem(draft), /work in real estate/);
	assert.equal(aboutProblem({ ...draft, profession: 'none' }), '');
	assert.match(aboutProblem({ ...draft, profession: 'agent', owned: '2.5' }), /whole number/);
});

test('answers the site does not know are dropped', () => {
	const about = cleanAbout({ owned: '1,200', assets: ['land', 'x'], profession: 'wizard' });
	assert.equal(about.owned, 1200);
	assert.deepEqual(about.assets, ['land']);
	assert.equal(about.profession, '');
	assert.equal(cleanAbout(undefined).owned, null);
	assert.equal(saysSomething(emptyAbout()), false);
});

test('suggestions put what matches the member’s interests first', () => {
	const picks = picksFor({
		about: { ...emptyAbout(), interests: ['taxes'] },
		handle: 'sample',
		articles: [
			{ id: 'a', headline: 'Sample story', href: '/news/a', date: '2026-12-30' },
			{ id: 'b', headline: 'Sample tax story', href: '/news/b', date: '2026-12-01' }
		],
		posts: [{ id: 'p', handle: 'sample', body: 'My own tax post' }]
	});
	assert.equal(picks.find((pick) => pick.id.startsWith('article:')).id, 'article:b');
	assert.equal(
		picks.some((pick) => pick.id === 'post:p'),
		false
	);
});

test('new members show only when they are near', () => {
	const members = [
		{ handle: 'near', location: 'Phoenix, AZ', joinedAt: '2026-12-30' },
		{ handle: 'far', location: 'Miami, FL', joinedAt: '2026-12-30' },
		{ handle: 'unknown', location: '', joinedAt: '2026-12-30' }
	];
	assert.deepEqual(
		membersNear(members, 'phoenix az', 'me').map((member) => member.handle),
		['near']
	);
	assert.deepEqual(membersNear(members, '', 'me'), []);
});

test('members to meet leave out people already followed and fall back to shared interests', () => {
	const about = { ...emptyAbout(), assets: ['short-term'] };
	const members = [
		{ handle: 'near', location: 'Phoenix, AZ', joinedAt: '2026-12-30' },
		{ handle: 'followed', location: 'Phoenix, AZ', isFollowing: true },
		{ handle: 'popular', location: '', followers: 9 },
		{ handle: 'alike', location: '', followers: 1, bio: 'I run an Airbnb' }
	];
	const near = peopleToMeet({ members, place: 'Phoenix, AZ', about, handle: 'me' });
	assert.deepEqual([near.near, near.people.map(({ handle }) => handle)], [true, ['near']]);
	const anywhere = peopleToMeet({ members, place: '', about, handle: 'me' });
	assert.equal(anywhere.near, false);
	assert.equal(anywhere.people[0].handle, 'alike');
	assert.equal(inCommon(members[3], about), 'Short-term rentals');
	assert.equal(isNewMember(members[0], Date.parse('2026-12-31')), true);
	assert.equal(isNewMember(members[2]), false);
});
