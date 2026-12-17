import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_LESSONS, MAX_UNITS, buildPath } from '../../src/lib/learn/path.js';
import { lessonFor } from '../../src/lib/learn/lesson/build.js';
import {
	BUDGETS,
	EXPERIENCE,
	INVEST_TYPES,
	TIMELINES,
	goalsFor
} from '../../src/lib/onboarding/why.js';
import { DOOR_OPTIONS } from '../../src/lib/onboarding/flow.js';

const journey = (overrides = {}) => ({
	experience: '',
	goals: [],
	location: '',
	investType: '',
	otherType: '',
	doors: '',
	budget: '',
	timeline: '',
	...overrides
});
const ids = (path) => path.units.map((unit) => unit.id);
const unitOf = (path, id) => path.units.find((unit) => unit.id === id);
const keysOf = (unit) => unit.lessons.map((lesson) => `${lesson.subjectId}/${lesson.id}`);
const withNone = (options) => ['', ...options.map((option) => option.id)];

function* everyJourney() {
	for (const experience of withNone(EXPERIENCE)) {
		const goalSets = [[], ...goalsFor(experience).map((goal) => [goal.id])];
		goalSets.push(goalsFor(experience).map((goal) => goal.id));
		for (const investType of withNone(INVEST_TYPES)) {
			for (const doors of withNone(DOOR_OPTIONS)) {
				for (const budget of withNone(BUDGETS)) {
					for (const timeline of withNone(TIMELINES)) {
						for (const goals of goalSets) {
							yield journey({ experience, investType, doors, budget, timeline, goals });
						}
					}
				}
			}
		}
	}
}

test('every set of answers gives a full path of real lessons with no repeats', () => {
	const known = new Set();
	for (const answers of everyJourney()) {
		const path = buildPath(answers);
		const label = JSON.stringify(answers);
		assert.ok(path.units.length >= 4 && path.units.length <= MAX_UNITS, label);
		assert.ok(path.headline, label);
		const keys = path.units.flatMap(keysOf);
		assert.equal(new Set(keys).size, keys.length, label);
		const names = path.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.name));
		assert.equal(new Set(names).size, names.length, label);
		const claims = [path.headline, ...path.units.map((unit) => unit.reason)].join(' ');
		const saysFirst = /first door|your first/.test(claims);
		const saysOwner = /already own|portfolio you run|your next|You own/.test(claims);
		assert.ok(!(saysFirst && saysOwner), `${label} ${claims}`);
		if (answers.timeline === 'now' && answers.experience) {
			assert.ok(ids(path).includes('offer') && ids(path).includes('loans'), label);
		}
		if (answers.experience !== 'new' && answers.experience) {
			assert.ok(!keys.includes('house-hacking/living-with-tenants'), label);
		}
		if (answers.experience === 'expert') {
			assert.ok(!keys.includes('financing/fha-and-low-down'), label);
		}
		for (const unit of path.units) {
			assert.ok(unit.title && unit.reason, label);
			assert.ok(unit.lessons.length >= 2 && unit.lessons.length <= MAX_LESSONS, label);
		}
		for (const key of keys) known.add(key);
		if (answers.experience && !['', 'other', 'land'].includes(answers.investType)) {
			assert.ok(ids(path).includes('strategy'), label);
		}
	}
	for (const key of known) assert.ok(lessonFor(...key.split('/')), key);
});

test('no answers gives the beginner path and claims nothing about the member', () => {
	const path = buildPath(journey());
	assert.equal(path.personal, false);
	assert.equal(path.units[0].id, 'first-steps');
	for (const text of [path.headline, ...path.units.map((unit) => unit.reason)]) {
		assert.doesNotMatch(text, /\byou(’re| said| want| own| picked)\b/i);
	}
});

test('a newcomer starts with first steps', () => {
	const path = buildPath(journey({ experience: 'new' }));
	assert.equal(path.personal, true);
	assert.equal(path.units[0].id, 'first-steps');
	assert.match(path.units[0].reason, /new/i);
});

test('someone with a deal behind them skips the first steps', () => {
	const path = buildPath(journey({ experience: 'some' }));
	assert.equal(path.units[0].id, 'numbers');
	assert.ok(!ids(path).includes('first-steps'));
});

test('a portfolio owner starts with portfolio design and gets taxes and exits', () => {
	const path = buildPath(journey({ experience: 'expert', doors: 'many' }));
	assert.equal(path.units[0].id, 'portfolio');
	assert.ok(ids(path).includes('taxes'));
	assert.ok(ids(path).includes('exits'));
});

test('a flipper gets flipping, rehab and contractor lessons', () => {
	const path = buildPath(journey({ experience: 'some', investType: 'flipping' }));
	const unit = unitOf(path, 'strategy');
	assert.match(unit.reason, /flip/i);
	assert.ok(keysOf(unit).includes('strategies/house-flipping'));
	assert.ok(keysOf(unit).includes('construction/planning-a-rehab'));
	assert.match(path.headline, /next flip/);
});

test('a short-term rental investor gets permits and pricing', () => {
	const unit = unitOf(
		buildPath(journey({ experience: 'new', investType: 'short-term' })),
		'strategy'
	);
	assert.ok(keysOf(unit).includes('short-and-mid-term/rules-and-permits'));
	assert.ok(keysOf(unit).includes('short-and-mid-term/pricing'));
});

test('goals move their unit up and explain why', () => {
	const plain = buildPath(journey({ experience: 'some' }));
	const rent = buildPath(journey({ experience: 'some', goals: ['rent'] }));
	assert.ok(ids(rent).indexOf('run') < ids(plain).indexOf('run'));
	assert.match(unitOf(rent, 'run').reason, /right rent/);
});

test('the first goal always gets its unit', () => {
	const tryNew = journey({
		experience: 'some',
		investType: 'single-family',
		timeline: 'now',
		goals: ['strategy']
	});
	assert.ok(ids(buildPath(tryNew)).includes('ways'));
	assert.ok(ids(buildPath({ ...tryNew, goals: ['track'] })).includes('portfolio'));
});

test('a flipper with no rentals gets offers instead of running rentals', () => {
	const path = ids(buildPath(journey({ experience: 'some', investType: 'flipping' })));
	assert.ok(path.includes('offer'));
	assert.ok(!path.includes('run'));
});

test('being ready to buy moves loans and offers ahead of where learners see them', () => {
	const now = ids(buildPath(journey({ experience: 'new', timeline: 'now' })));
	const learning = ids(buildPath(journey({ experience: 'new', timeline: 'learning' })));
	assert.ok(now.indexOf('loans') < learning.indexOf('loans'));
	assert.ok(now.includes('offer'));
});

test('budget and doors choose the loans', () => {
	const loans = (answers) => keysOf(unitOf(buildPath(journey(answers)), 'loans'));
	assert.ok(
		loans({ experience: 'new', budget: 'under-150' }).includes('financing/fha-and-low-down')
	);
	assert.ok(
		loans({ experience: 'some', budget: 'over-1m' }).includes('financing/commercial-loans')
	);
	assert.ok(
		!loans({ experience: 'new', investType: 'single-family', budget: 'over-1m' }).includes(
			'financing/commercial-loans'
		)
	);
	assert.ok(
		loans({ experience: 'some', investType: 'flipping', budget: 'over-1m' }).includes(
			'financing/hard-and-private-money'
		)
	);
	assert.ok(loans({ experience: 'some', doors: 'few' }).includes('financing/dscr'));
});

test('land has no lesson, so the path does not claim one', () => {
	const path = buildPath(journey({ experience: 'some', investType: 'land' }));
	assert.ok(!ids(path).includes('strategy'));
	const text = [path.headline, ...path.units.flatMap((unit) => [unit.title, unit.reason])].join(
		' '
	);
	assert.doesNotMatch(text, /\bland\b/i);
});
