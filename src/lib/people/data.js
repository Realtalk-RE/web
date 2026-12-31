import { cached } from '#lib/cache.js';
import { getPublicProfile, listFeed, listFollowing, searchPeople } from '#lib/forums/api.js';
import { resolveCity } from '#lib/connect/cities.js';
import { placeFor } from '#lib/places/places.js';
import { FOUNDER, withFounder } from './founder.js';
import { FOLLOWING, FOR_YOU, mergePeople } from './people.js';

const PAGE = 50;
const MAX_PEOPLE = 150;
const LOOKUPS_AT_ONCE = 5;
const LOCATION_TTL_MS = 10 * 60_000;
const RECENT_POSTS = 100;

export const locationKey = (handle) => `people:location:${handle}`;

const withMarketCity = (person) => ({
	...person,
	city: person.market ? resolveCity(placeFor(person.market)?.place) : null
});

async function everyPage(fetchPage) {
	const people = [];
	let hasMore = true;
	while (hasMore && people.length < MAX_PEOPLE) {
		const page = await fetchPage({ limit: PAGE, offset: people.length });
		people.push(...page.people);
		hasMore = page.hasMore && page.people.length > 0;
	}
	return { people: people.map(withMarketCity), complete: !hasMore };
}

export async function loadPeople() {
	const [members, posts] = await Promise.all([
		everyPage((options) => searchPeople('', options)),
		listFeed({ limit: RECENT_POSTS }).catch(() => [])
	]);
	return {
		...members,
		posts,
		people: mergePeople(members.people, await feedAuthors(posts, members.people))
	};
}

export async function feedAuthors(posts, known) {
	const seen = new Set(known.map(({ handle }) => handle));
	const handles = [...new Set(posts.map(({ handle }) => handle))].filter(
		(handle) => handle && !seen.has(handle)
	);
	const authors = [];
	const work = async () => {
		for (let handle = handles.shift(); handle; handle = handles.shift()) {
			const found = await getPublicProfile(handle, { limit: 1 }).catch(() => null);
			if (found)
				authors.push({
					...found.profile,
					role: '',
					market: '',
					city: resolveCity(found.profile.location)
				});
		}
	};
	await Promise.all(Array.from({ length: LOOKUPS_AT_ONCE }, work));
	return authors.sort((a, b) => a.handle.localeCompare(b.handle));
}

export async function findPeople({ view, query, myHandle }) {
	if (query) return (await everyPage((options) => searchPeople(query, options))).people;
	if (view === FOR_YOU) return [];
	if (view === FOLLOWING) {
		return myHandle ? (await everyPage((options) => listFollowing(myHandle, options))).people : [];
	}
	return (await everyPage((options) => searchPeople('', { ...options, role: view }))).people;
}

async function cityOfProfile(handle) {
	try {
		const location = await cached(
			locationKey(handle),
			async () => (await getPublicProfile(handle, { limit: 1 }))?.profile.location ?? '',
			{ ttlMs: LOCATION_TTL_MS }
		);
		return resolveCity(location);
	} catch {
		return null;
	}
}

export async function findCities(people) {
	const queue = [...people];
	const cities = new Map();
	const work = async () => {
		for (let person = queue.shift(); person; person = queue.shift()) {
			const city = await cityOfProfile(person.handle);
			if (city) cities.set(person.handle, city);
		}
	};
	await Promise.all(Array.from({ length: LOOKUPS_AT_ONCE }, work));
	return cities;
}

export const loadRole = (role) =>
	cached(
		`people:role:${role}`,
		async () => {
			const people = await findPeople({ view: role, query: '' });
			const cities = await findCities(people);
			return people.map((person) => ({
				...person,
				city: cities.get(person.handle) ?? person.city
			}));
		},
		{ ttlMs: LOCATION_TTL_MS }
	);

export async function loadFounder() {
	try {
		const found = await getPublicProfile(FOUNDER.handle, { limit: 1 });
		return found && withFounder(found.profile);
	} catch {
		return null;
	}
}
