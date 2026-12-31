import { valueOnOrBefore } from '#lib/portfolio/holdings.js';
import { costsOf, debtOf, equityOf } from './numbers.js';

const STORAGE_KEY = 'rt-door-track';
const DAY_MS = 86_400_000;
export const CHANGE_DAYS = 30;

const dayOf = (time) => new Date(time).toISOString().slice(0, 10);
const cutoff = (now) => now - CHANGE_DAYS * DAY_MS;

function readAll() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
	} catch {
		return {};
	}
}

function write(changes) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readAll(), ...changes }));
	} catch {
		return;
	}
}

export function readTrack(owner) {
	const days = readAll()[owner];
	return Array.isArray(days) ? days : [];
}

const without = (days, id) =>
	days
		.map((day) => ({
			...day,
			houses: Object.fromEntries(Object.entries(day.houses).filter(([key]) => key !== id))
		}))
		.filter((day) => Object.keys(day.houses).length);

export function addDay(days, houses, now) {
	const date = dayOf(now);
	const today = {
		date,
		houses: Object.fromEntries(
			houses.map((house) => [
				house.id,
				{ equity: equityOf(house), cashFlow: costsOf(house).cashFlow }
			])
		)
	};
	const earlier = days.filter((day) => day.date < date);
	const needed = earlier.findLastIndex((day) => Date.parse(day.date) <= cutoff(now));
	return [...earlier.slice(Math.max(0, needed)), today];
}

export function keepToday(owner, houses, now = Date.now()) {
	const days = addDay(readTrack(owner), houses, now);
	write({ [owner]: days });
	return days;
}

export const dropTrack = (owner, id) => write({ [owner]: without(readTrack(owner), id) });

export function moveTrack(from, to, oldId, newId) {
	const source = readTrack(from);
	const byDate = new Map(readTrack(to).map((day) => [day.date, day]));
	for (const { date, houses } of source) {
		if (!houses[oldId]) continue;
		const day = byDate.get(date) ?? { date, houses: {} };
		byDate.set(date, { date, houses: { ...day.houses, [newId]: houses[oldId] } });
	}
	const moved = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
	write({ [from]: without(source, oldId), [to]: moved });
}

function equityFromValues(house, history, now) {
	const value = valueOnOrBefore(history, cutoff(now));
	const debt = debtOf(house);
	return value === null || debt === null ? null : value - debt;
}

export function monthChange({ houses, properties = [], days = [], now = Date.now() }) {
	const before = days.findLast((day) => Date.parse(day.date) <= cutoff(now))?.houses ?? {};
	const histories = new Map(properties.map((p) => [p.id, p.history]));
	const change = { equity: null, cashFlow: null };
	for (const house of houses) {
		const today = { equity: equityOf(house), cashFlow: costsOf(house).cashFlow };
		const then = {
			equity: before[house.id]?.equity ?? equityFromValues(house, histories.get(house.id), now),
			cashFlow: before[house.id]?.cashFlow ?? null
		};
		for (const key of ['equity', 'cashFlow']) {
			if (today[key] === null || then[key] === null) continue;
			change[key] = (change[key] ?? 0) + today[key] - then[key];
		}
	}
	return change;
}

export function changeStarts(days, houses, now = Date.now()) {
	const ids = houses.map((house) => house.id);
	const first = days.find((day) => ids.some((id) => day.houses[id]));
	return (first ? Date.parse(first.date) : now) + CHANGE_DAYS * DAY_MS;
}
