import { NEAR_MILES, milesFrom, resolveCity } from '#lib/connect/cities.js';
import { ROLES, roleLabel } from '#lib/squad/squad.js';

export const FOR_YOU = 'for-you';
export const FOLLOWING = 'following';
export const NEAR = 'near';
export const ROWS_PER_CARD = 4;
export const SUGGESTED_PER_DEAL = 6;
export const DEALS_SHOWN = 3;

const PLURALS = {
	agent: 'Agents',
	lender: 'Lenders',
	contractor: 'Contractors',
	manager: 'Property managers'
};
const CITY_AND_STATE = /,\s*([^,]+),\s*([A-Za-z]{2})\b/;

export const PROFESSIONS = ROLES.map(({ id, icon }) => ({ id, icon, label: PLURALS[id] }));

export function viewFrom(value) {
	return value === FOLLOWING || PROFESSIONS.some(({ id }) => id === value) ? value : FOR_YOU;
}

export function peopleHref({ view = FOR_YOU, city = '' } = {}) {
	const params = new URLSearchParams();
	if (view === NEAR) params.set('near', 'me');
	else if (view !== FOR_YOU) params.set('show', view);
	if (city) params.set('city', city);
	const query = params.toString();
	return query ? `/people?${query}` : '/people';
}

export function inView(person, view) {
	if (view === FOR_YOU) return true;
	return view === FOLLOWING ? person.isFollowing : person.role === view;
}

export function matchesWords(person, query) {
	const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
	const about = [
		person.displayName,
		person.handle,
		person.city?.label,
		roleLabel(person.role),
		person.bio
	]
		.filter(Boolean)
		.join(' ')
		.toLowerCase();
	return words.every((word) => about.includes(word));
}

export function isNear(person, city) {
	if (!city) return true;
	const miles = person.city ? milesFrom(city, person.city) : null;
	return miles !== null && miles <= NEAR_MILES;
}

export const aboutPerson = (person) =>
	[person.city?.label.split(',')[0], person.bio].filter(Boolean).join(' · ');

export function nearFirst(people, city, myHandle = '') {
	const others = people
		.filter(({ handle }) => handle !== myHandle)
		.sort((a, b) => b.followers - a.followers || a.handle.localeCompare(b.handle));
	return {
		near: others.filter((person) => isNear(person, city)),
		elsewhere: others.filter((person) => !isNear(person, city))
	};
}

export function mergePeople(first, second) {
	const known = new Set(first.map(({ handle }) => handle));
	return [...first, ...second.filter(({ handle }) => !known.has(handle))];
}

export function mostActive(posts, people, count = ROWS_PER_CARD) {
	const tally = new Map();
	for (const { handle } of posts) tally.set(handle, (tally.get(handle) ?? 0) + 1);
	return people
		.filter(({ handle }) => tally.has(handle))
		.map((person) => ({ ...person, posts: tally.get(person.handle) }))
		.sort((a, b) => b.posts - a.posts || a.handle.localeCompare(b.handle))
		.slice(0, count);
}

export const mostFollowed = (people, count = ROWS_PER_CARD) =>
	people
		.filter(({ followers }) => followers > 0)
		.sort((a, b) => b.followers - a.followers || a.handle.localeCompare(b.handle))
		.slice(0, count);

export function dealCity(address) {
	const found = CITY_AND_STATE.exec(address ?? '');
	return found ? resolveCity(`${found[1]}, ${found[2]}`) : null;
}

export const withArticle = (label) =>
	`${/^[aeiou]/i.test(label) ? 'an' : 'a'} ${label.toLowerCase()}`;

export function needsLabel(roles) {
	if (!roles.length) return '';
	const [first, ...rest] = roles;
	const needs = `Needs ${withArticle(roleLabel(first))}`;
	return rest.length ? `${needs} and ${rest.length} more` : needs;
}

export function rolesMissing(squad) {
	const filled = new Set([...squad.members, ...squad.sent].map(({ person }) => person.role));
	return ROLES.map(({ id }) => id).filter((id) => !filled.has(id));
}

function oneOfEachFirst(people, roles) {
	const byRole = roles.map((role) => people.filter((person) => person.role === role));
	const rounds = Math.max(0, ...byRole.map((group) => group.length));
	return Array.from({ length: rounds }, (_, i) => byRole.map((group) => group[i])).flat();
}

export function suggestForDeals({ deals, people, squad, myHandle = '' }) {
	const roles = rolesMissing(squad);
	return deals
		.map((deal) => {
			const city = dealCity(deal.address);
			const nearby = city
				? people.filter((person) => person.handle !== myHandle && isNear(person, city))
				: [];
			return {
				deal,
				city,
				needs: needsLabel(roles),
				people: oneOfEachFirst(nearby, roles).filter(Boolean).slice(0, SUGGESTED_PER_DEAL)
			};
		})
		.filter((group) => group.people.length)
		.slice(0, DEALS_SHOWN);
}

export const suggestAnyone = ({ people, myHandle = '' }) =>
	people
		.filter(({ handle, isFollowing, role, bio }) => {
			return handle !== myHandle && !isFollowing && (role || bio);
		})
		.slice(0, SUGGESTED_PER_DEAL);
