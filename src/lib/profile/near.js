import { resolveCity } from '#lib/connect/cities.js';
import { isNear } from '#lib/people/people.js';
import { ASSET_CLASSES, INTERESTS } from './about.js';

const NEW_FOR_MS = 30 * 86400000;

const time = (value) => new Date(value ?? 0).getTime() || 0;

export function membersNear(members, place, handle) {
	const city = resolveCity(place);
	if (!city?.center) return [];
	return members
		.filter((member) => member.handle !== handle)
		.map((member) => ({ ...member, city: resolveCity(member.location) ?? member.city ?? null }))
		.filter((member) => member.city?.center && isNear(member, city))
		.sort((a, b) => time(b.joinedAt) - time(a.joinedAt));
}

export function withRecent(people, recent) {
	const newest = new Map(recent.map((member) => [member.handle, member]));
	const known = new Set(people.map(({ handle }) => handle));
	return [
		...people.map((person) => ({
			...person,
			location: newest.get(person.handle)?.location ?? '',
			joinedAt: newest.get(person.handle)?.joinedAt ?? ''
		})),
		...recent.filter(({ handle }) => !known.has(handle))
	];
}

export const isNewMember = (member, now = Date.now()) =>
	Boolean(member.joinedAt) && now - time(member.joinedAt) <= NEW_FOR_MS;

export function inCommon(member, about) {
	const mine = [
		...ASSET_CLASSES.filter(({ id }) => about.assets.includes(id)),
		...INTERESTS.filter(({ id }) => about.interests.includes(id))
	];
	return mine.find(({ words }) => words.test(member.bio ?? ''))?.label ?? '';
}

export function peopleToMeet({ members, place, about, handle = '', count = 3 }) {
	const others = members.filter((member) => member.handle !== handle && !member.isFollowing);
	const near = membersNear(others, place, handle);
	if (near.length) return { near: true, people: near.slice(0, count) };
	const alike = (member) => Number(Boolean(inCommon(member, about)));
	const people = others.toSorted(
		(a, b) => alike(b) - alike(a) || (b.followers ?? 0) - (a.followers ?? 0)
	);
	return { near: false, people: people.slice(0, count) };
}
