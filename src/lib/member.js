import { DOOR_OPTIONS } from './onboarding/flow.js';
import {
	cleanGoals,
	cleanText,
	isBudget,
	isExperience,
	isInvestType,
	isTimeline
} from './onboarding/why.js';

const STORAGE_KEY = 'rt-member';

export const ROLES = [
	{ id: 'new', icon: 'growth', title: 'New to investing', subtitle: 'Looking for my first deal' },
	{ id: 'investor', icon: 'house-split', title: 'I own rentals', subtitle: 'Growing my portfolio' },
	{ id: 'agent', icon: 'key', title: 'Agent', subtitle: 'I help people buy and sell' },
	{ id: 'lender', icon: 'bank', title: 'Lender', subtitle: 'I make loans' },
	{ id: 'contractor', icon: 'wrench', title: 'Contractor', subtitle: 'I fix and build' },
	{ id: 'manager', icon: 'people', title: 'Property manager', subtitle: 'I run rentals for owners' }
];

export const STRATEGIES = [
	{ id: 'long-term', icon: 'home', title: 'Long-term rentals' },
	{ id: 'house-hack', icon: 'house-split', title: 'House hacking' },
	{ id: 'brrrr', icon: 'refresh', title: 'BRRRR' },
	{ id: 'short-term', icon: 'calendar', title: 'Short-term rentals' },
	{ id: 'mid-term', icon: 'clock', title: 'Mid-term rentals' },
	{ id: 'flip', icon: 'wrench', title: 'Fix and flip' },
	{ id: 'section-8', icon: 'shield', title: 'Section 8' }
];

const ROLE_IDS = new Set(ROLES.map((r) => r.id));
const STRATEGY_IDS = new Set(STRATEGIES.map((s) => s.id));

export function saveMemberAnswers({ role, strategies }) {
	const clean = {
		role: ROLE_IDS.has(role) ? role : '',
		strategies: (strategies ?? []).filter((s) => STRATEGY_IDS.has(s))
	};
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
	} catch {
		return;
	}
}

export function readMemberAnswers() {
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
		if (!saved) return { role: '', strategies: [] };
		return {
			role: ROLE_IDS.has(saved.role) ? saved.role : '',
			strategies: (saved.strategies ?? []).filter((s) => STRATEGY_IDS.has(s))
		};
	} catch {
		return { role: '', strategies: [] };
	}
}

const JOURNEY_KEY = 'rt-member-journey';

const DOOR_IDS = new Set(DOOR_OPTIONS.map((option) => option.id));

const EMPTY_JOURNEY = {
	experience: '',
	goals: [],
	location: '',
	investType: '',
	otherType: '',
	doors: '',
	budget: '',
	timeline: ''
};

function cleanJourney(raw) {
	const experience = isExperience(raw?.experience) ? raw.experience : '';
	const investType = isInvestType(raw?.investType) ? raw.investType : '';
	return {
		experience,
		goals: cleanGoals(experience, raw?.goals),
		location: cleanText(raw?.location, 80),
		investType,
		otherType: investType === 'other' ? cleanText(raw?.otherType, 60) : '',
		doors: DOOR_IDS.has(raw?.doors) ? raw.doors : '',
		budget: isBudget(raw?.budget) ? raw.budget : '',
		timeline: isTimeline(raw?.timeline) ? raw.timeline : ''
	};
}

export function saveJourney(journey) {
	const clean = cleanJourney(journey);
	try {
		localStorage.setItem(JOURNEY_KEY, JSON.stringify(clean));
	} catch {
		return clean;
	}
	return clean;
}

export function readJourney() {
	try {
		return cleanJourney(JSON.parse(localStorage.getItem(JOURNEY_KEY) ?? 'null'));
	} catch {
		return { ...EMPTY_JOURNEY };
	}
}

export function hasMemberAnswers() {
	const { role, strategies } = readMemberAnswers();
	return Boolean(role || strategies.length || readJourney().experience);
}

const CITIES_KEY = 'rt-member-cities';
export const MAX_CITIES = 5;
const CITY_ID = /^[a-z0-9-]{2,80}$/;

const cleanCities = (list) =>
	[...new Set((Array.isArray(list) ? list : []).filter((c) => CITY_ID.test(c)))].slice(
		0,
		MAX_CITIES
	);

export function readMemberCities() {
	try {
		return cleanCities(JSON.parse(localStorage.getItem(CITIES_KEY) ?? '[]'));
	} catch {
		return [];
	}
}

export function saveMemberCities(cities) {
	const clean = cleanCities(cities);
	try {
		localStorage.setItem(CITIES_KEY, JSON.stringify(clean));
	} catch {
		return clean;
	}
	return clean;
}
