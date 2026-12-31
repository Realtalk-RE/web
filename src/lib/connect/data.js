import { forget } from '#lib/cache.js';
import {
	createPost,
	ensureProfile,
	getProfile,
	listFeed,
	saveProfile,
	setReaction
} from '#lib/forums/api.js';
import { findNearMe } from '#lib/learn/markets/data.js';
import { findCities, loadPeople, locationKey } from '#lib/people/data.js';
import { cityAt, resolveCity } from './cities.js';
import { meetupBody, toMeetup } from './meetups.js';

const LOCATION_TIMEOUT_MS = 10_000;
const MEETUP_POSTS = 100;
const POST_CATEGORY = 'single-family';

export async function loadMembers() {
	const { people } = await loadPeople();
	const cities = await findCities(people);
	return people
		.map((person) => ({ ...person, city: cities.get(person.handle) ?? person.city }))
		.filter(({ city }) => city)
		.sort((a, b) => a.handle.localeCompare(b.handle));
}

export async function findHome(signedIn) {
	let location = null;
	if (signedIn) {
		try {
			location = (await getProfile())?.location ?? '';
		} catch {
			location = null;
		}
	}
	return { location, city: resolveCity(location) ?? (await guessCity().catch(() => null)) };
}

export const loadMeetups = async () =>
	(await listFeed({ limit: MEETUP_POSTS })).map(toMeetup).filter(Boolean);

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

export async function setGoing(meetup, on) {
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
