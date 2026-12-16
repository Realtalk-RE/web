import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';

export const LOAN_KEYS = ['down', 'subDown', 'rate', 'term', 'ltv', 'amort'];

export const PM_CALCULATORS = new Set(['mid-term', 'short-term']);

export const loanOfficer = {
	icon: 'bank',
	logo: '/partners/one-brokerage.png',
	logoAlt: 'The One Brokerage',
	question: 'Want to speak with a loan officer?',
	note: `Competitive rates. Licensed loan officers. Tons of products. ${COMPANY_NOTE} ${LENDING_NOTICE}`,
	label: 'Talk to The One Brokerage',
	href: 'https://www.theonebrokerage.com'
};

export const propertyManager = {
	icon: 'key',
	question: 'Want to speak with a PM?',
	note: `Coast to Coast Getaways manages furnished short and mid-term rentals. ${COMPANY_NOTE}`,
	label: 'Talk to Coast to Coast',
	href: 'https://coasttocoastgetaways.com'
};

export const CPA_CALCULATORS = new Set(['taxes']);

export const cpa = {
	icon: 'briefcase',
	question: 'Want to talk to an RTRE CPA?',
	note: 'A CPA who works with real estate investors can check these numbers and help you plan.',
	label: 'Connect me with a CPA',
	href: `mailto:info@davidgreene24.com?subject=${encodeURIComponent(
		'Please connect me with an RTRE CPA'
	)}&body=${encodeURIComponent(
		'Hi, I used the Income taxes calculator on RealTalk and would like to be put in touch with a CPA.\n\nName:\nPhone:\nState:\nWhat I need help with:\n'
	)}`
};

// Better-Guests: shown on the short-term rental calculator.
export const BETTER_GUESTS_CALCULATORS = new Set(['short-term']);

export const betterGuests = {
	icon: 'people',
	question: 'Want better guests?',
	note: 'Every guest verified, every host vetted. Sign up for early access.',
	label: 'Join Better-Guests',
	href: 'https://www.better-guests.com'
};

// The Real Talk Real Estate show that covers each calculator's topic. Every show
// is part of The David Greene Show feed for now; give a show its own `href` when
// it gets its own feed.
const DAVID_GREENE_SHOW =
	'https://podcasts.apple.com/us/podcast/the-david-greene-show/id1755485708';

const SHOWS = {
	shortTerm: { name: 'Short Term Talk', about: 'short and mid-term rentals' },
	mortgage: { name: 'Mortgage Monday', about: 'rates, loans and refinancing' },
	cre: { name: 'Real CRE', about: 'commercial real estate' },
	finance: { name: 'Finance Friday', about: 'taxes and building wealth' },
	realtor: { name: 'Real Talk Realtor', about: 'buying, selling and your home' },
	main: { name: 'The David Greene Show', about: 'rentals, BRRRR and growing a portfolio' }
};

const SHOW_FOR = {
	'short-term': 'shortTerm',
	'mid-term': 'shortTerm',
	refinance: 'mortgage',
	afford: 'mortgage',
	dscr: 'mortgage',
	commercial: 'cre',
	'cap-rate': 'cre',
	taxes: 'finance',
	'better-than-cash-flow': 'finance',
	'sell-or-keep': 'realtor',
	'rent-vs-buy': 'realtor',
	'home-cost': 'realtor'
};

/** The "Subscribe to the podcast" prompt for a calculator. */
export function podcastFor(id) {
	const show = SHOWS[SHOW_FOR[id] ?? 'main'];
	return {
		icon: 'podcasts',
		question: show.name,
		note: `Real Talk Real Estate on ${show.about}.`,
		label: 'Subscribe to the podcast',
		href: show.href ?? DAVID_GREENE_SHOW
	};
}
