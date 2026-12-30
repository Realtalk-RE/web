import { FED_DECISIONS } from '../news/fed.js';
import {
	FED_ODDS,
	MORTGAGE_FIVE_YEARS,
	MORTGAGE_YEAR,
	PEOPLE,
	QUESTIONS,
	RECESSION_FIVE_YEARS,
	RECESSION_YEAR,
	SCORES
} from './sample.js';

export const MACRO_PAGES = [
	{ id: 'big-picture', label: 'The big picture', href: '/macro', icon: 'globe' },
	{ id: 'fed-rates', label: 'Fed rates', href: '/macro/fed-rates', icon: 'bank' },
	{ id: 'leaderboard', label: 'Leaderboard', href: '/macro/leaderboard', icon: 'trophy' },
	{ id: 'activity', label: 'Activity', href: '/macro/activity', icon: 'pulse' }
];

export const activeMacroPage = (path) =>
	MACRO_PAGES.find((page) => page.href === path.replace(/\/+$/, ''))?.id ?? '';

const RANGES = {
	'3m': { months: 3, period: 'past 3 months' },
	'1y': { months: 12, period: 'past year' },
	'5y': { months: 60, period: 'past 5 years' }
};

const WEEKS_IN_THREE_MONTHS = 14;

const monthYear = (date) => date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

const plural = (count, word) => `${count} ${word}${count === '1' ? '' : 's'}`;

function trend(title, range, points, now, digits) {
	const moved = points.at(-1) - points[0];
	return {
		title,
		points,
		format: (value) => `${value.toFixed(digits)}%`,
		change: plural(Math.abs(moved).toFixed(digits), 'point'),
		period: RANGES[range].period,
		up: moved >= 0,
		from: monthYear(new Date(now.getFullYear(), now.getMonth() - RANGES[range].months, 1))
	};
}

const cut = (range, year, fiveYears) =>
	({ '3m': year.slice(-WEEKS_IN_THREE_MONTHS), '1y': year, '5y': fiveYears })[range];

export function bigPicture(range, now = new Date()) {
	return [
		trend('30-year mortgage rate', range, cut(range, MORTGAGE_YEAR, MORTGAGE_FIVE_YEARS), now, 1),
		trend('Chance of a recession', range, cut(range, RECESSION_YEAR, RECESSION_FIVE_YEARS), now, 0)
	];
}

export const todaysRate = MORTGAGE_YEAR.at(-1);

export const FED_OUTCOMES = [
	{ id: 'cut', label: 'Cut by a quarter point', word: 'Cut', icon: 'trend-down' },
	{ id: 'hold', label: 'No change', word: 'No change', icon: 'scale' },
	{ id: 'raise', label: 'Raise by a quarter point', word: 'Raise', icon: 'trend-up' }
];

const FED_TIME_ZONE = 'America/New_York';
const DAY_MS = 86400000;
const MEETINGS_SHOWN = 4;

const easternDay = (time) =>
	new Date(time).toLocaleDateString('en-CA', { timeZone: FED_TIME_ZONE });

function dayLabel(iso, now) {
	const days = Math.round((Date.parse(iso) - Date.parse(easternDay(now))) / DAY_MS);
	if (days === 0) return 'today';
	return `${days} ${days === 1 ? 'day' : 'days'} away`;
}

export function fedMeetings(now = Date.now()) {
	return FED_DECISIONS.filter(({ decisionAt }) => Date.parse(decisionAt) > now)
		.map(({ decisionAt }) => ({ decisionAt, id: easternDay(decisionAt) }))
		.filter(({ id }) => FED_ODDS[id])
		.slice(0, MEETINGS_SHOWN)
		.map(({ decisionAt, id }) => {
			const day = (options) =>
				new Date(decisionAt).toLocaleDateString('en-US', { timeZone: FED_TIME_ZONE, ...options });
			const odds = FED_OUTCOMES.map((outcome) => ({
				...outcome,
				percent: FED_ODDS[id][outcome.id]
			}));
			return {
				id,
				label: day({ month: 'short', day: 'numeric' }),
				date: day({ month: 'short', day: 'numeric', year: 'numeric' }),
				away: dayLabel(id, now),
				odds,
				likely: odds.reduce((best, outcome) => (outcome.percent > best.percent ? outcome : best)),
				past: FED_ODDS[id].past
			};
		});
}

const MONTHS_IN_THREE = 4;

export function oddsTrend(meeting, range, now = new Date()) {
	const points = range === '3m' ? meeting.past.slice(-MONTHS_IN_THREE) : meeting.past;
	const word = meeting.likely.word.toLowerCase();
	return trend(
		`Chance of ${meeting.likely.id === 'hold' ? word : `a ${word}`}`,
		range,
		points,
		now,
		0
	);
}

const answered = (value) => value === 'yes' || value === 'no';

export function questionsWith(answers) {
	return QUESTIONS.map(({ id, question, yes, no }) => {
		const answer = answered(answers[id]) ? answers[id] : '';
		const said = yes + (answer === 'yes' ? 1 : 0);
		const votes = yes + no + (answer ? 1 : 0);
		return { id, question, answer, votes, percent: (said / votes) * 100 };
	});
}

const ANSWERS_KEY = 'rt-macro-answers';

export function loadAnswers(storage) {
	try {
		const kept = JSON.parse(storage.getItem(ANSWERS_KEY) ?? '{}');
		return kept && typeof kept === 'object' ? kept : {};
	} catch {
		return {};
	}
}

export function saveAnswers(storage, answers) {
	try {
		storage.setItem(ANSWERS_KEY, JSON.stringify(answers));
		return true;
	} catch {
		return false;
	}
}

export const BOARDS = [
	{ id: 'calls', label: 'Best calls', score: (n) => `${n}% right` },
	{ id: 'helpful', label: 'Most helpful', score: (n) => `${n.toLocaleString('en-US')} thanks` },
	{ id: 'homes', label: 'Homes bought', score: (n) => `${n} ${n === 1 ? 'home' : 'homes'}` }
];

export const PERIODS = [
	{ id: 'today', label: 'Today' },
	{ id: 'weekly', label: 'Weekly' },
	{ id: 'monthly', label: 'Monthly' },
	{ id: 'all', label: 'All' }
];

export const faceOf = (id) => `/macro/people/${id}.webp`;

export function leaders(board, period, search = '') {
	const wanted = search.trim().toLowerCase();
	const { score } = BOARDS.find((b) => b.id === board);
	return Object.entries(SCORES[board][period])
		.sort(([, a], [, b]) => b - a)
		.map(([id, value], i) => ({
			id,
			rank: i + 1,
			name: PEOPLE[id].name,
			sub: `${PEOPLE[id].role} · ${PEOPLE[id].city}`,
			score: score(value)
		}))
		.filter(({ name }) => name.toLowerCase().includes(wanted));
}
