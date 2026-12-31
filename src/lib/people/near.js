import { milesFrom, NEAR_MILES } from '#lib/connect/cities.js';
import { zoomToFit } from '#lib/components/ImmersiveMap/overlays.js';

export const NEAR_ROWS = 4;
const FILL_TO = 6;
const MAX_PINS = 8;
const MAP_PIXELS = 256;
const METERS_PER_MILE = 1609.34;
const MILES_PER_LAT_DEGREE = 69;
const SMALLEST_REACH_MILES = 12;
const EDGE_ROOM = 1.3;
const PIN_STEP = 0.3;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const SAMPLE_PEOPLE = [
	{ name: 'Maya', role: 'agent', bio: 'Helps investors find small multifamily homes.' },
	{ name: 'Theo', role: 'lender', bio: 'Rental and rehab loans for investors.' },
	{ name: 'Rosa', role: 'contractor', bio: 'Kitchens, baths and full rehabs.' },
	{ name: 'Omar', role: 'manager', bio: 'Places tenants and looks after rentals.' },
	{ name: 'June', role: '', bio: 'Owns three doors and is looking for a fourth.' },
	{ name: 'Eli', role: '', bio: 'Saving for a first house hack.' }
].map(({ name, role, bio }) => ({
	handle: `sample-${name.toLowerCase()}`,
	displayName: name,
	role,
	bio,
	avatarSrc: '',
	followers: 0,
	following: 0,
	isFollowing: false,
	market: '',
	sample: true
}));

export function peopleNear(people, city, myHandle = '') {
	if (!city) return [];
	return people
		.filter(({ handle }) => handle !== myHandle)
		.map((person) => ({ ...person, miles: person.city ? milesFrom(city, person.city) : null }))
		.filter(({ miles }) => miles !== null && miles <= NEAR_MILES)
		.sort((a, b) => a.miles - b.miles || a.handle.localeCompare(b.handle));
}

export function withSamples(near, city) {
	if (!city) return near;
	const samples = SAMPLE_PEOPLE.slice(0, Math.max(0, FILL_TO - near.length));
	return [...near, ...samples.map((person) => ({ ...person, city, miles: 0 }))];
}

function reachOf(people) {
	const farthest = Math.max(0, ...people.map(({ miles }) => miles));
	return Math.max(SMALLEST_REACH_MILES, farthest * EDGE_ROOM);
}

export function nearCamera(people, city) {
	const across = reachOf(people.slice(0, MAX_PINS)) * 2 * METERS_PER_MILE;
	return {
		...city.center,
		zoom: zoomToFit(city.center.lat, across, MAP_PIXELS),
		bearing: 0,
		pitch: 0
	};
}

export function nearPins(people, city) {
	const shown = people.slice(0, MAX_PINS);
	const step = reachOf(shown) * PIN_STEP;
	const placed = new Map();
	return shown.map((person) => {
		const { center } = person.city.center ? person.city : city;
		const spot = `${center.lat},${center.lon}`;
		const index = placed.get(spot) ?? 0;
		placed.set(spot, index + 1);
		const miles = step * Math.sqrt(index + 1);
		const angle = index * GOLDEN_ANGLE - Math.PI / 2;
		const milesPerLon = MILES_PER_LAT_DEGREE * Math.cos((center.lat * Math.PI) / 180);
		return {
			id: person.handle,
			person,
			lat: center.lat + (Math.sin(angle) * miles) / MILES_PER_LAT_DEGREE,
			lon: center.lon + (Math.cos(angle) * miles) / milesPerLon
		};
	});
}
