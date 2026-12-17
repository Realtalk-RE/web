import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MOODS } from '../../src/lib/components/Character/david.js';
import { LINES } from '../../src/lib/characters/lines.js';
import {
	MOMENT_MOODS,
	charactersOn,
	createDirector,
	react,
	setCharactersOn
} from '../../src/lib/characters/director.js';

const EXPECTED_MOODS = {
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
const SPOKEN_MOMENTS = Object.keys(EXPECTED_MOODS).filter((moment) => moment !== 'idle');
const ROLLS = [0, 0.2, 0.4, 0.6, 0.8, 0.999];

const store = new Map();
const workingStorage = {
	getItem: (key) => store.get(key) ?? null,
	setItem: (key, value) => store.set(key, String(value))
};

function useStorage(descriptor) {
	Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...descriptor });
}

beforeEach(() => {
	store.clear();
	useStorage({ value: workingStorage });
});

test('each moment shows its mood', () => {
	assert.deepEqual(MOMENT_MOODS, EXPECTED_MOODS);
	for (const [moment, mood] of Object.entries(EXPECTED_MOODS)) {
		const reaction = react(moment, { days: 5 });
		assert.equal(reaction.mood, mood, moment);
		assert.equal(reaction.character, 'david', moment);
	}
});

test('every mood used exists in the art', () => {
	for (const mood of Object.values(MOMENT_MOODS)) assert.ok(MOODS.includes(mood), mood);
});

test('every moment that speaks has lines for every character', () => {
	for (const [character, moments] of Object.entries(LINES)) {
		assert.deepEqual(Object.keys(moments).sort(), [...SPOKEN_MOMENTS].sort(), character);
		for (const [moment, lines] of Object.entries(moments)) {
			assert.ok(lines.length >= 2, `${character} ${moment}`);
			assert.equal(new Set(lines).size, lines.length, `${character} ${moment} repeats a line`);
		}
	}
});

test('every line is under 60 characters, even with a long streak', () => {
	for (const line of Object.values(LINES).flatMap((moments) => Object.values(moments).flat())) {
		assert.ok(line.replaceAll('{days}', '1000').length < 60, line);
	}
});

test('idle and unknown moments are idle with no line', () => {
	for (const moment of ['idle', 'nonsense', 'constructor', '', undefined]) {
		assert.deepEqual(react(moment), { character: 'david', mood: 'idle', line: null });
	}
});

test('an unknown character keeps its name and says nothing', () => {
	assert.deepEqual(react('wrong', { character: 'nobody' }), {
		character: 'nobody',
		mood: 'oops',
		line: null
	});
});

test('the random source picks the line', () => {
	assert.equal(react('correct', { random: () => 0 }).line, LINES.david.correct[0]);
	assert.equal(react('correct', { random: () => 0.999 }).line, LINES.david.correct.at(-1));
});

test('the same input gives the same reaction', () => {
	const context = { days: 4, recent: { streak: '3 days in a row.' }, random: () => 0.5 };
	assert.deepEqual(react('streak', context), react('streak', context));
	assert.deepEqual(context.recent, { streak: '3 days in a row.' });
});

test('a recent line is never picked again', () => {
	for (const moment of SPOKEN_MOMENTS) {
		for (const roll of ROLLS) {
			const context = { days: 7, random: () => roll };
			const { line } = react(moment, context);
			const next = react(moment, { ...context, recent: { [moment]: line } });
			assert.notEqual(next.line, line, moment);
		}
	}
});

test('a director never repeats a line for a moment, even with other moments between', () => {
	for (const roll of ROLLS) {
		const direct = createDirector({ days: 7, random: () => roll });
		const last = {};
		for (let round = 0; round < 12; round++) {
			for (const moment of SPOKEN_MOMENTS) {
				const { line } = direct(moment);
				assert.notEqual(line, last[moment], moment);
				last[moment] = line;
			}
		}
	}
});

test('a line that opens with the avoided words is never picked', () => {
	const echoes = [
		['correctAfterRetry', 'Got it!', 'Got it. That one will stick now.'],
		['shown', 'Here’s the answer', 'Here’s the answer. Now it’s yours to keep.']
	];
	for (const [moment, avoid, echo] of echoes) {
		assert.ok(LINES.david[moment].includes(echo), echo);
		for (const roll of ROLLS) {
			const direct = createDirector({ avoid, random: () => roll });
			for (let round = 0; round < 12; round++) assert.notEqual(direct(moment).line, echo);
		}
	}
});

test('avoided words only count as whole words at the start', () => {
	const random = () => 0;
	for (const avoid of ['Nail', 'On to the next one', '', undefined]) {
		assert.equal(react('correct', { avoid, random }).line, LINES.david.correct[0], avoid);
	}
	assert.notEqual(react('correct', { avoid: 'nailed IT!', random }).line, LINES.david.correct[0]);
});

test('a new day does not bring back the same streak sentence', () => {
	const direct = createDirector({ random: () => 0 });
	const first = direct('streak', { days: 3 }).line;
	const second = direct('streak', { days: 4 }).line;
	assert.notEqual(second.replace('4', '3'), first);
});

test('a short streak falls back to lesson done', () => {
	for (const days of [undefined, null, NaN, 0, 1]) {
		const { mood, line } = react('streak', { days });
		assert.equal(mood, 'celebrate');
		assert.ok(LINES.david.lessonDone.includes(line), String(days));
	}
});

test('a short streak and lesson done do not repeat each other', () => {
	const direct = createDirector({ days: 1, random: () => 0 });
	assert.notEqual(direct('streak').line, direct('lessonDone').line);
});

test('streak lines carry the day count from two days up', () => {
	for (const days of [2, 30]) {
		for (const roll of ROLLS) {
			const { line } = react('streak', { days, random: () => roll });
			assert.ok(line.includes(String(days)), line);
			assert.ok(!line.includes('{'), line);
		}
	}
});

test('hiding characters silences every moment until they are turned back on', () => {
	assert.equal(charactersOn(), true);
	setCharactersOn(false);
	assert.equal(store.get('rt-characters-off'), '1');
	assert.equal(charactersOn(), false);
	for (const moment of [...Object.keys(EXPECTED_MOODS), 'nonsense']) {
		assert.equal(react(moment, { days: 5 }), null, moment);
	}
	assert.equal(createDirector()('correct'), null);
	setCharactersOn(true);
	assert.equal(charactersOn(), true);
	assert.equal(react('correct').mood, 'happy');
});

test('characters stay on when there is no localStorage', () => {
	useStorage({ value: undefined });
	assert.equal(charactersOn(), true);
	assert.doesNotThrow(() => setCharactersOn(false));
	assert.equal(react('correct').mood, 'happy');
});

test('characters stay on when localStorage throws', () => {
	const blocked = () => {
		throw new Error('blocked');
	};
	for (const descriptor of [{ get: blocked }, { value: { getItem: blocked, setItem: blocked } }]) {
		useStorage(descriptor);
		assert.equal(charactersOn(), true);
		assert.doesNotThrow(() => setCharactersOn(false));
		assert.equal(react('correct').mood, 'happy');
	}
});
