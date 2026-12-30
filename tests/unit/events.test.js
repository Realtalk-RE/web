import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveCity } from '../../src/lib/connect/cities.js';
import {
	attendanceLabel,
	calendarMarks,
	cityName,
	cityPhoto,
	countByRegion,
	dayParts,
	eventFilters,
	eventsIn,
	findEvents,
	groupByDay,
	mapPoints
} from '../../src/lib/connect/events.js';
import { meetupBody, suggestedTitle, toMeetup } from '../../src/lib/connect/meetups.js';
import { placeOnLand } from '../../src/lib/components/DotMap/land.js';
import { redirectFor } from '../../src/lib/redirects.js';

const NOW = Date.parse('2027-01-10T18:00:00Z');
const event = (id, over = {}) => {
	const { city = 'Columbus, OH', date = '2027-01-15', going = false, mine, ...rest } = over;
	const draft = { title: id, city: resolveCity(city), date, time: '18:30', spot: 'Cafe', ...rest };
	return toMeetup({
		id,
		handle: 'maya',
		likes: 2,
		mine,
		myReaction: going ? 'like' : '',
		body: meetupBody(draft)
	});
};
const events = [
	event('buyers', { date: '2027-01-15', going: true }),
	event('duplex', { date: '2027-01-15', kind: 'tour', city: 'Cleveland, OH' }),
	event('lender', { date: '2027-01-12', kind: 'coffee', city: 'Austin, TX' }),
	event('old', { date: '2027-01-02', mine: true }),
	event('older', { date: '2026-12-20' })
];
const ids = (list) => list.map(({ id }) => id);

test('the kind of event reads back from its post, and older posts are meetups', () => {
	assert.equal(event('a', { kind: 'tour' }).kind, 'tour');
	assert.equal(event('a').kind, 'meetup');
	assert.doesNotMatch(event('a').post.body, /Type:/);
	assert.equal(suggestedTitle(resolveCity('Austin, TX'), 'tour'), 'Austin property tour');
	assert.equal(suggestedTitle(null, 'coffee'), 'Investor coffee');
});

test('upcoming runs soonest first and past runs latest first', () => {
	assert.deepEqual(ids(eventsIn('upcoming', events, NOW)), ['lender', 'buyers', 'duplex']);
	assert.deepEqual(ids(eventsIn('past', events, NOW)), ['old', 'older']);
});

test('each filter counts what it would show', () => {
	const city = resolveCity('Columbus, OH');
	const counts = Object.fromEntries(
		eventFilters(events, { city }).map(({ id, count }) => [id, count])
	);
	for (const [filter, count] of Object.entries(counts))
		assert.equal(findEvents(events, { filter, city }).length, count, filter);
	assert.deepEqual(counts, { going: 2, near: 3, meetup: 3, tour: 1, coffee: 1 });
	assert.equal(findEvents(events, { filter: 'near', city: null }).length, 0);
});

test('search matches a name, city or host, and a day narrows further', () => {
	assert.deepEqual(ids(findEvents(events, { words: ' austin ' })), ['lender']);
	assert.equal(findEvents(events, { words: 'maya' }).length, events.length);
	assert.deepEqual(ids(findEvents(events, { words: 'duplex', day: '2027-01-15' })), ['duplex']);
	assert.equal(findEvents(events, { day: '2027-01-14' }).length, 0);
});

test('events on one day share a heading and a calendar mark', () => {
	assert.deepEqual(
		groupByDay(eventsIn('upcoming', events, NOW)).map((day) => [day.date, day.events.length]),
		[
			['2027-01-12', 1],
			['2027-01-15', 2]
		]
	);
	const marks = calendarMarks(events);
	assert.deepEqual(marks['2027-01-15'], { count: 2, going: true });
	assert.deepEqual(marks['2027-01-12'], { count: 1, going: false });
	assert.deepEqual(dayParts('2027-01-07'), { date: 'Jan 7, 2027', weekday: 'Thursday' });
});

test('a city shows its full state name, and can be found by it', () => {
	assert.equal(cityName(resolveCity('Akron, OH')), 'Akron, Ohio');
	assert.equal(cityName(resolveCity('Toronto, ON')), 'Toronto, ON');
	assert.equal(findEvents(events, { words: 'ohio' }).length, 4);
});

test('regions count every event and the map shows each city once', () => {
	const all = [...events, event('north', { city: 'Toronto, ON' })];
	assert.deepEqual(countByRegion(all), [
		{ name: 'Ohio', count: 4 },
		{ name: 'Canada', count: 1 },
		{ name: 'Texas', count: 1 }
	]);
	assert.equal(mapPoints(all).length, 4);
	assert.equal(mapPoints([event('small', { city: 'Bastrop, TX' })]).length, 0);
});

test('dots land inside the map, west to east and north to south', () => {
	const ohio = placeOnLand({ lat: 39.96, lon: -83 });
	const london = placeOnLand({ lat: 51.5, lon: 0 });
	assert.ok(ohio.x < london.x && ohio.y > london.y);
	for (const spot of [ohio, london, placeOnLand({ lat: 21.3, lon: -157.8 })])
		assert.ok(spot.x > 0 && spot.x < 1 && spot.y > 0 && spot.y < 1);
});

test('a known city has a small photo with its credit, and an unknown one has none', () => {
	const photo = cityPhoto(resolveCity('Columbus, OH'));
	assert.match(photo.src, /330px-/);
	assert.ok(photo.credit && photo.sourceUrl);
	assert.match(cityPhoto(resolveCity('Austin, TX')).src, /w=330/);
	assert.equal(cityPhoto(resolveCity('Bastrop, TX')), null);
});

test('attendance says going before the event and signed up after it', () => {
	assert.equal(attendanceLabel(events[0]), '2 going');
	assert.equal(attendanceLabel(events[0], 'past'), '2 signed up');
	assert.equal(attendanceLabel({ interested: 0 }), '');
});

test('old Connect links open Events', () => {
	assert.equal(redirectFor('/connect'), '/events');
});
