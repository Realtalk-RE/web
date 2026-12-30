import { STATES } from '#lib/learn/markets/quiz.js';
import { photoSrc } from '#lib/market/photos.js';
import { placeLabelled } from '#lib/places/resolve.js';
import { splitByDistance } from './cities.js';
import { EVENT_KINDS, bySoonest, isUpcoming } from './meetups.js';

const THUMBNAIL = '330px-';
const FULL_SIZE = '1920px-';
const THUMBNAIL_WIDTH = 330;
const FALLBACK_REGION = 'Elsewhere';

export const PERIODS = [
	{ id: 'upcoming', label: 'Upcoming' },
	{ id: 'past', label: 'Past' }
];

export const isGoing = (event) => event.amInterested || event.mine;

export function eventsIn(period, events, now = Date.now()) {
	if (period === 'past')
		return bySoonest(events.filter((event) => !isUpcoming(event, now))).reverse();
	return bySoonest(events.filter((event) => isUpcoming(event, now)));
}

function passes(filter, events, city) {
	if (filter === 'going') return events.filter(isGoing);
	if (filter === 'near') {
		const near = new Set(splitByDistance(events, city).near.map((event) => event.id));
		return events.filter((event) => near.has(event.id));
	}
	return events.filter((event) => !filter || event.kind === filter);
}

export function eventFilters(events, { city = null, nearLabel = 'Near you' } = {}) {
	const options = [
		{ id: 'going', label: 'Going' },
		{ id: 'near', label: nearLabel },
		...EVENT_KINDS.map(({ id, plural }) => ({ id, label: plural }))
	];
	return options.map((option) => ({ ...option, count: passes(option.id, events, city).length }));
}

export function findEvents(events, { filter = '', city = null, words = '', day = '' } = {}) {
	const wanted = words.trim().toLowerCase();
	return passes(filter, events, city).filter(
		(event) =>
			(!day || event.date === day) &&
			(!wanted ||
				[event.title, event.city.label, cityName(event.city), event.spot, event.host].some((text) =>
					text.toLowerCase().includes(wanted)
				))
	);
}

export function groupByDay(events) {
	const days = new Map();
	for (const event of events) days.set(event.date, [...(days.get(event.date) ?? []), event]);
	return [...days].map(([date, found]) => ({ date, events: found }));
}

export function calendarMarks(events) {
	const marks = {};
	for (const event of events) {
		const mark = (marks[event.date] ??= { count: 0, going: false });
		mark.count += 1;
		mark.going ||= isGoing(event);
	}
	return marks;
}

const stateCode = (city) => city.label.split(',')[1]?.trim() ?? '';

export function cityName(city) {
	const state = STATES[stateCode(city)];
	return state ? `${city.label.split(',')[0]}, ${state}` : city.label;
}

function regionOf(city) {
	const code = stateCode(city);
	const country = placeLabelled(city.label)?.country;
	if (country && country !== 'United States') return country;
	return STATES[code] || code || FALLBACK_REGION;
}

export function countByRegion(events) {
	const counts = new Map();
	for (const { city } of events) {
		const region = regionOf(city);
		counts.set(region, (counts.get(region) ?? 0) + 1);
	}
	return [...counts]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function mapPoints(events) {
	const points = new Map();
	for (const { city } of events) {
		if (city.center) points.set(city.label, { id: city.label, ...city.center });
	}
	return [...points.values()];
}

export function cityPhoto(city) {
	const place = placeLabelled(city.label);
	if (!place?.photo) return null;
	const src = photoSrc(place, THUMBNAIL_WIDTH).replace(`/${FULL_SIZE}`, `/${THUMBNAIL}`);
	return { ...place.photo, src };
}

export function dayParts(date) {
	const day = new Date(`${date}T00:00:00Z`);
	const format = (options) => day.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
	return {
		date: format({ month: 'short', day: 'numeric', year: 'numeric' }),
		weekday: format({ weekday: 'long' })
	};
}

export function attendanceLabel(event, period = 'upcoming') {
	if (!event.interested) return '';
	return `${event.interested} ${period === 'past' ? 'signed up' : 'going'}`;
}
