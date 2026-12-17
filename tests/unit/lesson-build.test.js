import test from 'node:test';
import assert from 'node:assert/strict';
import { LIBRARY } from '../../src/lib/learn/library.js';
import { lessonFor } from '../../src/lib/learn/lesson/build.js';

const lessons = LIBRARY.flatMap((subject) =>
	subject.topics.map((topic) => ({
		key: `${subject.id}/${topic.id}`,
		build: () => lessonFor(subject.id, topic.id)
	}))
);

test('every lesson in the library builds', () => {
	for (const { key, build } of lessons) assert.doesNotThrow(build, key);
});

test('every quiz question has text options and a valid answer', () => {
	for (const { key, build } of lessons) {
		for (const step of build().steps.filter((s) => s.kind === 'choice')) {
			assert.ok(
				step.options.every((option) => typeof option === 'string'),
				key
			);
			assert.ok(step.options[step.answer], key);
			assert.doesNotMatch(step.prompt, /\[object/, key);
		}
	}
});

test('a lesson keeps its links as points the reader can follow', () => {
	const { steps } = lessonFor('how-to-use-this-site', 'run-the-numbers');
	const links = steps.find((step) => step.title === 'Go there').points;
	assert.deepEqual(links[0], { label: 'Calculators', href: '/analyze' });
});
