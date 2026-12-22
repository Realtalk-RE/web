import { cached, forget } from '#lib/cache.js';
import {
	createPost,
	ensureProfile,
	getPublicProfile,
	listFeed,
	saveProfile,
	searchPeople,
	setReaction
} from '#lib/forums/api.js';
import { findNearMe } from '#lib/learn/markets/data.js';
import { placeFor } from '#lib/places/places.js';
import { cityAt, resolveCity } from './cities.js';
import { meetupBody, toMeetup, upcomingMeetups } from './meetups.js';

const PAGE = 50;
const MAX_MEMBERS = 150;
const locationKey = (handle) => `connect:location:${handle}`;
const LOOKUPS_AT_ONCE = 5;
const LOCATION_TTL_MS = 10 * 60_000;
const LOCATION_TIMEOUT_MS = 10_000;
const MEETUP_POSTS = 100;
const POST_CATEGORY = 'single-family';

async function listMembers() {
	const people = [];
	let hasMore = true;
	while (hasMore && people.length < MAX_MEMBERS) {
		const page = await searchPeople('', { limit: PAGE, offset: people.length });
		people.push(...page.people);
		hasMore = page.hasMore && page.people.length > 0;
	}
	return people.slice(0, MAX_MEMBERS);
}

async function locationOf(person) {
	try {
		const location = await cached(
			locationKey(person.handle),
			async () => (await getPublicProfile(person.handle, { limit: 1 }))?.profile.location ?? '',
			{ ttlMs: LOCATION_TTL_MS }
		);
		return location || placeFor(person.market)?.place || '';
	} catch {
		return placeFor(person.market)?.place ?? '';
	}
}

export async function loadMembers() {
	const queue = await listMembers();
	const placed = [];
	const work = async () => {
		for (let person = queue.shift(); person; person = queue.shift()) {
			const city = resolveCity(await locationOf(person));
			if (city) placed.push({ ...person, city });
		}
	};
	await Promise.all(Array.from({ length: LOOKUPS_AT_ONCE }, work));
	return placed.sort((a, b) => a.handle.localeCompare(b.handle));
}

export const loadMeetups = async () => upcomingMeetups(await listFeed({ limit: MEETUP_POSTS }));

export async function startMeetup(draft) {
	await ensureProfile();
	const post = await createPost({
		category: POST_CATEGORY,
		city_label: draft.city.label,
		body: meetupBody(draft),
		embed: null,
		poll: null,
		thread: []
	});
	return toMeetup(post);
}

export async function setInterested(meetup, on) {
	return toMeetup(await setReaction(meetup.id, on ? 'like' : ''));
}

export async function saveMyCity(city) {
	const profile = await ensureProfile();
	const saved = await saveProfile({
		handle: profile.handle,
		avatarUrl: profile.avatar_url,
		location: city.label
	});
	forget(locationKey(profile.handle));
	return saved;
}

export async function guessCity() {
	const found = await findNearMe();
	const { lat, lon } = found?.place ?? {};
	if (Number.isFinite(lat) && Number.isFinite(lon)) {
		const near = cityAt({ lat, lon });
		if (near) return near;
	}
	return found?.market ? resolveCity(`${found.market.name}, ${found.market.state}`) : null;
}

export function cityFromBrowser() {
	return new Promise((resolve, reject) => {
		if (typeof navigator === 'undefined' || !navigator.geolocation) {
			reject(new Error('unsupported'));
			return;
		}
		navigator.geolocation.getCurrentPosition(
			({ coords }) => resolve(cityAt({ lat: coords.latitude, lon: coords.longitude })),
			reject,
			{ timeout: LOCATION_TIMEOUT_MS }
		);
	});
}
