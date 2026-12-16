import { cleanGoals, isExperience } from './onboarding/why.js';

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

export function saveJourney({ experience, goals }) {
	const clean = {
		experience: isExperience(experience) ? experience : '',
		goals: cleanGoals(experience, goals)
	};
	try {
		localStorage.setItem(JOURNEY_KEY, JSON.stringify(clean));
	} catch {
		return clean;
	}
	return clean;
}

export function readJourney() {
	try {
		const saved = JSON.parse(localStorage.getItem(JOURNEY_KEY) ?? 'null');
		const experience = isExperience(saved?.experience) ? saved.experience : '';
		return { experience, goals: cleanGoals(experience, saved?.goals) };
	} catch {
		return { experience: '', goals: [] };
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
