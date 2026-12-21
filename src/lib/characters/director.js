import { LINES } from './lines.js';

const CHARACTERS_OFF_KEY = 'rt-characters-off';
const SHORTEST_STREAK = 2;

export const MOMENT_MOODS = {
	greet: 'greet',
	thinking: 'thinking',
	correct: 'happy',
	correctAfterRetry: 'happy',
	wrong: 'oops',
	shown: 'idle',
	streak: 'celebrate',
	lessonDone: 'celebrate',
	idle: 'idle'
};

export function charactersOn() {
	try {
		if (typeof localStorage === 'undefined') return true;
		return localStorage.getItem(CHARACTERS_OFF_KEY) !== '1';
	} catch {
		return true;
	}
}

export function setCharactersOn(on) {
	try {
		if (typeof localStorage === 'undefined') return;
		localStorage.setItem(CHARACTERS_OFF_KEY, on ? '0' : '1');
	} catch {}
}

const own = (table, key) => (Object.hasOwn(table, key) ? table[key] : undefined);
const asTemplate = (line) => line.replace(/\d+/g, '{days}');

const wordsOf = (text) => text.toLowerCase().match(/[\p{L}\p{N}’']+/gu) ?? [];

function opensWith(line, opening) {
	const words = wordsOf(line);
	return opening.length > 0 && opening.every((word, i) => words[i] === word);
}

function pickLine(lines, { recent, avoid, random }) {
	const opening = wordsOf(avoid);
	const distinct = lines.filter((line) => !opensWith(line, opening));
	const allowed = distinct.length ? distinct : lines;
	const spoken = new Set(Object.values(recent).filter(Boolean).map(asTemplate));
	const fresh = allowed.filter((line) => !spoken.has(line));
	const pool = fresh.length ? fresh : allowed;
	return pool[Math.floor(random() * pool.length)] ?? null;
}

export function react(
	moment,
	{ character = 'david', days = 0, recent = {}, avoid = '', random = Math.random } = {}
) {
	if (!charactersOn()) return null;
	const told = moment === 'streak' && !(days >= SHORTEST_STREAK) ? 'lessonDone' : moment;
	const lines = own(own(LINES, character) ?? {}, told) ?? [];
	const line = pickLine(lines, { recent, avoid, random })?.replaceAll('{days}', days) ?? null;
	return { character, mood: own(MOMENT_MOODS, told) ?? 'idle', line };
}

export function createDirector(defaults = {}) {
	const recent = {};
	return (moment, context = {}) => {
		const reaction = react(moment, { ...defaults, ...context, recent });
		if (reaction?.line) recent[moment] = reaction.line;
		return reaction;
	};
}
