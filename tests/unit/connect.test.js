import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	cityAt,
	resolveCity,
	splitByDistance,
	suggestCities
} from '../../src/lib/connect/cities.js';
import {
	bySoonest,
	clockIn,
	dayOptions,
	meetupBody,
	meetupProblem,
	toMeetup,
	upcomingMeetups
} from '../../src/lib/connect/meetups.js';

const NOW = Date.parse('2027-01-10T18:00:00Z');
const austin = resolveCity('Austin, TX');
const draft = {
	title: '',
	city: austin,
	date: '2027-01-15',
	time: '18:30',
	spot: 'Radio Coffee, 4204 Menchaca Rd',
	notes: 'New investors welcome.\n\nAsk for Dana.'
};
const post = (over = {}) => ({
	id: 'm1',
	parentId: '',
	articleId: '',
	handle: 'dana',
	likes: 3,
	myReaction: 'like',
	body: meetupBody(draft),
	...over
});

test('a city is found however a member typed it', () => {
	for (const text of ['Austin, TX', 'austin', 'Austin, Texas', ' austin,  tx ', 'Austin Texas'])
		assert.equal(resolveCity(text).label, 'Austin, TX', text);
	assert.equal(resolveCity(''), null);
	assert.equal(resolveCity(undefined), null);
});

test('a same-named city in another state is not mistaken for the big one', () => {
	const city = resolveCity('Phoenix, NY');
	assert.equal(city.label, 'Phoenix, NY');
	assert.equal(city.center, null);
	assert.equal(splitByDistance([{ city }], resolveCity('Phoenix, AZ')).near.length, 0);
	const suburb = resolveCity('Mesa, AZ');
	assert.equal(suburb.label, 'Mesa, AZ');
	assert.equal(splitByDistance([{ city: suburb }], resolveCity('Phoenix, AZ')).near.length, 1);
});

test('a town we have no map point for still matches itself', () => {
	const near = splitByDistance([{ city: resolveCity('Bastrop, TX') }], resolveCity('bastrop')).near;
	assert.equal(near.length, 1);
});

test('members are split into near and far, closest first', () => {
	const members = ['Phoenix, AZ', 'San Antonio, TX', 'Austin, TX', 'Dallas, TX'].map((label) => ({
		city: resolveCity(label)
	}));
	const { near, far } = splitByDistance(members, austin);
	assert.deepEqual(
		near.map((m) => m.city.label),
		['Austin, TX', 'San Antonio, TX']
	);
	assert.equal(far.at(-1).city.label, 'Phoenix, AZ');
});

test('typing a few letters suggests cities', () => {
	assert.ok(suggestCities('aus').some((city) => city.label === 'Austin, TX'));
	assert.deepEqual(suggestCities('a'), []);
});

test('a phone’s location becomes the nearest city, and the open ocean none', () => {
	assert.equal(cityAt({ lat: 33.42, lon: -111.83 }).label, 'Phoenix, AZ');
	assert.equal(cityAt({ lat: 0, lon: -140 }), null);
});

test('a meetup reads back from its post exactly as it was entered', () => {
	const meetup = toMeetup(post());
	assert.equal(meetup.title, 'Austin real estate investor meetup');
	assert.equal(meetup.city.label, 'Austin, TX');
	assert.equal(meetup.date, draft.date);
	assert.equal(meetup.time, draft.time);
	assert.equal(meetup.spot, draft.spot);
	assert.equal(meetup.notes, draft.notes);
	assert.equal(meetup.interested, 3);
	assert.equal(meetup.amInterested, true);
	assert.match(post().body, /When: Friday, January 15, 2027 at 6:30 PM/);
});

test('noon and midnight keep their hour', () => {
	for (const time of ['12:00', '00:30', '09:00'])
		assert.equal(toMeetup(post({ body: meetupBody({ ...draft, time }) })).time, time);
});

test('line breaks in the name or place cannot add fake lines', () => {
	const body = meetupBody({ ...draft, title: 'Hi\nCity: Miami, FL', spot: 'Here\n\nThere' });
	assert.equal(toMeetup(post({ body })).city.label, 'Austin, TX');
	assert.equal(toMeetup(post({ body })).spot, 'Here There');
});

test('ordinary posts and replies are not meetups', () => {
	assert.equal(toMeetup(post({ body: 'Anyone want to do a meetup?' })), null);
	assert.equal(toMeetup(post({ body: 'Meetup: soon' })), null);
	assert.equal(toMeetup(post({ parentId: 'p1' })), null);
});

test('past meetups drop off, on the clock of the city they are in', () => {
	const list = (date, time) =>
		upcomingMeetups([post({ body: meetupBody({ ...draft, date, time }) })], NOW).length;
	assert.equal(clockIn('America/Chicago', NOW).time, '12:00');
	assert.equal(list('2027-01-10', '10:00'), 1);
	assert.equal(list('2027-01-10', '08:30'), 0);
	assert.equal(list('2027-01-11', '08:30'), 1);
});

test('the day list starts today and nothing is picked for you', () => {
	const days = dayOptions('America/Chicago', NOW);
	assert.equal(days[0].value, '');
	assert.deepEqual(days[1], { value: '2027-01-10', label: 'Sunday, January 10' });
});

test('the soonest meetup comes first', () => {
	const at = (date) => toMeetup(post({ id: date, body: meetupBody({ ...draft, date }) }));
	assert.deepEqual(
		bySoonest([at('2027-02-01'), at('2027-01-20')]).map((m) => m.date),
		['2027-01-20', '2027-02-01']
	);
});

test('a meetup needs a city, a day still ahead and a place', () => {
	assert.equal(meetupProblem(draft, NOW), null);
	assert.equal(meetupProblem({ ...draft, city: null }, NOW).field, 'city');
	assert.equal(meetupProblem({ ...draft, date: '' }, NOW).field, 'date');
	assert.equal(meetupProblem({ ...draft, date: '2027-01-09' }, NOW).field, 'date');
	assert.equal(meetupProblem({ ...draft, spot: ' ' }, NOW).field, 'spot');
});
