import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	dealCity,
	inView,
	isNear,
	matchesWords,
	mergePeople,
	mostActive,
	NEAR,
	mostFollowed,
	nearFirst,
	needsLabel,
	peopleHref,
	suggestAnyone,
	suggestForDeals,
	viewFrom
} from '../../src/lib/people/people.js';
import { resolveCity } from '../../src/lib/connect/cities.js';
import { redirectFor } from '../../src/lib/redirects.js';

const person = (handle, over = {}) => ({
	handle,
	displayName: '',
	bio: '',
	role: '',
	followers: 0,
	isFollowing: false,
	city: null,
	...over
});
const inPhoenix = { city: resolveCity('Phoenix, AZ') };
const NO_SQUAD = { members: [], sent: [] };
const deal = { id: 'd1', address: '55 Pine St, Phoenix, AZ 85013' };

test('Connect opens Events, and Near you keeps its place', () => {
	assert.equal(redirectFor('/connect'), '/events');
	assert.equal(peopleHref({ view: NEAR, city: 'Austin, TX' }), '/people?near=me&city=Austin%2C+TX');
});

test('an unknown list falls back to For you', () => {
	assert.equal(viewFrom('agent'), 'agent');
	assert.equal(viewFrom('following'), 'following');
	assert.equal(viewFrom('plumber'), 'for-you');
	assert.equal(viewFrom(null), 'for-you');
});

test('links keep the list and the city together', () => {
	assert.equal(peopleHref(), '/people');
	assert.equal(
		peopleHref({ view: 'agent', city: 'Austin, TX' }),
		'/people?show=agent&city=Austin%2C+TX'
	);
});

test('search finds people by name, city or what they do', () => {
	const noor = person('noor', {
		displayName: 'Noor Ali',
		role: 'agent',
		bio: 'Duplexes',
		...inPhoenix
	});
	for (const words of ['', 'noor', 'PHOENIX', 'agent phoenix', 'duplex'])
		assert.ok(matchesWords(noor, words), words);
	assert.ok(!matchesWords(noor, 'lender'));
});

test('lists hold only the people they name', () => {
	assert.ok(inView(person('a', { role: 'agent' }), 'agent'));
	assert.ok(!inView(person('a', { role: 'lender' }), 'agent'));
	assert.ok(!inView(person('a'), 'following'));
	assert.ok(inView(person('a', { isFollowing: true }), 'following'));
});

test('a place keeps people nearby and leaves out those with no city', () => {
	const phoenix = resolveCity('Phoenix, AZ');
	assert.ok(isNear(person('a', inPhoenix), phoenix));
	assert.ok(!isNear(person('a', { city: resolveCity('Austin, TX') }), phoenix));
	assert.ok(!isNear(person('a'), phoenix));
	assert.ok(isNear(person('a'), null));
});

test('merging never shows a person twice', () => {
	const merged = mergePeople([person('a'), person('b')], [person('b'), person('c')]);
	assert.deepEqual(
		merged.map(({ handle }) => handle),
		['a', 'b', 'c']
	);
});

test('most active counts recent posts, and most followed skips people with none', () => {
	const people = [person('a', { followers: 1 }), person('b'), person('c', { followers: 9 })];
	const posts = ['b', 'a', 'b', 'stranger'].map((handle) => ({ handle }));
	assert.deepEqual(
		mostActive(posts, people).map(({ handle, posts: count }) => [handle, count]),
		[
			['b', 2],
			['a', 1]
		]
	);
	assert.deepEqual(
		mostFollowed(people).map(({ handle }) => handle),
		['c', 'a']
	);
});

test('a deal’s city comes from its address', () => {
	assert.equal(dealCity(deal.address).label, 'Phoenix, AZ');
	assert.equal(dealCity('55 Pine St'), null);
	assert.equal(dealCity(undefined), null);
});

test('a deal says what it still needs', () => {
	assert.equal(needsLabel(['agent', 'lender', 'manager']), 'Needs an agent and 2 more');
	assert.equal(needsLabel(['lender']), 'Needs a lender');
	assert.equal(needsLabel([]), '');
});

test('a deal suggests nearby people for the roles still open, one of each first', () => {
	const people = [
		person('agent1', { role: 'agent', ...inPhoenix }),
		person('agent2', { role: 'agent', ...inPhoenix }),
		person('lender1', { role: 'lender', ...inPhoenix }),
		person('manager1', { role: 'manager', ...inPhoenix }),
		person('me', { role: 'agent', ...inPhoenix }),
		person('faraway', { role: 'agent', city: resolveCity('Austin, TX') })
	];
	const squad = { members: [{ person: { role: 'manager' } }], sent: [] };
	const [group] = suggestForDeals({ deals: [deal], people, squad, myHandle: 'me' });
	assert.equal(group.needs, 'Needs an agent and 2 more');
	assert.deepEqual(
		group.people.map(({ handle }) => handle),
		['agent1', 'lender1', 'agent2']
	);
	assert.deepEqual(suggestForDeals({ deals: [deal], people: [], squad: NO_SQUAD }), []);
});

test('without a deal, suggestions skip me, people I follow and blank profiles', () => {
	const people = [
		person('me', { bio: 'Hi' }),
		person('followed', { bio: 'Hi', isFollowing: true }),
		person('blank'),
		person('dana', { bio: 'Hi' })
	];
	assert.deepEqual(
		suggestAnyone({ people, myHandle: 'me' }).map(({ handle }) => handle),
		['dana']
	);
});

test('people near the deal come first, then the rest, most followed on top and never yourself', () => {
	const cleveland = resolveCity('Cleveland, OH');
	const people = [
		person('far', { city: resolveCity('Phoenix, AZ'), followers: 90 }),
		person('small', { city: cleveland, followers: 1 }),
		person('big', { city: cleveland, followers: 8 }),
		person('me', { city: cleveland, followers: 20 })
	];
	const { near, elsewhere } = nearFirst(people, cleveland, 'me');
	assert.deepEqual(
		near.map(({ handle }) => handle),
		['big', 'small']
	);
	assert.deepEqual(
		elsewhere.map(({ handle }) => handle),
		['far']
	);
});
