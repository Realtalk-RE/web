import { blankDraft, houseFrom } from './record.js';

const FUTURE_ID = 'future-1';
const DAY_MS = 86_400_000;
const CHART_DAYS = 366;

export const FUTURE_HOUSES = [
	{ ...houseFrom({ ...blankDraft(), address: 'Future property 1' }), id: FUTURE_ID, future: true }
];

export const FUTURE_CITIES = [{ label: 'Future city', note: '$0', share: 0 }];

const dayOf = (time) => new Date(time).toISOString().slice(0, 10);

export const futureTrack = (now = Date.now()) => [
	{
		id: FUTURE_ID,
		history: [
			{ date: dayOf(now - CHART_DAYS * DAY_MS), value: 0 },
			{ date: dayOf(now - (CHART_DAYS / 2) * DAY_MS), value: 0 },
			{ date: dayOf(now), value: 0 }
		]
	}
];
