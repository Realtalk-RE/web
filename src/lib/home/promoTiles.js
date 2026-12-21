import { card } from './feedCards.js';
import { GUIDES, guideHref } from '#lib/guides.js';
import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';
import { loanOfficer } from '#lib/calculators/helpLinks.js';
import { PROGRAMS } from '#lib/mentorship.js';

const BOOKS = [
	'Long-Distance Real Estate Investing',
	'BRRRR',
	'Better Than Cash Flow',
	'Pillars of Wealth',
	'Sold',
	'Skill',
	'Scale'
];

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const program = (id) => PROGRAMS.find((p) => p.id === id);

export const ROTATING_GUIDES = ['house-hacking', 'brrrr', 'long-distance', 'pillars'];

export function guideOfTheWeek(now = Date.now()) {
	const ready = ROTATING_GUIDES.map((id) => GUIDES.find((g) => g.id === id)).filter(
		(g) => g && guideHref(g)
	);
	if (!ready.length) return null;
	return ready[Math.floor(now / WEEK_MS) % ready.length];
}

export function promoTiles(now = Date.now()) {
	const mastermind = program('mastermind');
	const spartan = program('spartan-league');
	const guide = guideOfTheWeek(now);
	return {
		greenePill: card('promo', {
			id: 'greene-pill',
			label: 'The Greene Pill',
			image: '/brand/greene-pill.jpg',
			imageAlt: 'The Greene Pill',
			shape: 'banner',
			title: 'Faith for the investor’s journey',
			body: 'David’s faith show: short episodes on faith, discipline and the life behind the deals.',
			cta: { label: 'Follow The Greene Pill', href: '/podcasts' }
		}),
		loanConsult: card('promo', {
			id: 'loan-consult',
			label: 'Free consultation',
			image: loanOfficer.logo,
			imageAlt: loanOfficer.logoAlt,
			shape: 'logo',
			title: 'Talk to a licensed loan officer, free',
			body: 'Review your options and improve your deal with a loan officer at The One Brokerage.',
			cta: { label: 'Book a free consultation', href: loanOfficer.href, external: true },
			note: `${COMPANY_NOTE} ${LENDING_NOTICE}`
		}),
		mastermind: mastermind
			? card('promo', {
					id: 'mastermind',
					label: mastermind.name,
					image: '/brand/dg-mastermind-lion.png',
					imageAlt: 'The DG Mastermind lion',
					shape: 'mark',
					title: mastermind.tagline,
					body: mastermind.points.join(' · '),
					cta: { label: mastermind.cta.label, href: mastermind.cta.href, external: true },
					link: { label: 'All mentorship', href: '/mentorship' }
				})
			: null,
		spartan: spartan
			? card('promo', {
					id: 'spartan-league',
					label: spartan.name,
					image: '/brand/spartan-league.png',
					imageAlt: 'The Spartan League',
					shape: 'mark',
					title: 'Build a fortress of faith.',
					body: 'Faith support for investors. Every Thursday · 5:00 PM PST.',
					cta: { label: 'Learn more', href: '/mentorship#program-spartan-league' }
				})
			: null,
		guide: guide
			? card('promo', {
					id: `guide-${guide.id}`,
					label: 'Free guide',
					image: `/guides/covers/${guide.file.replace(/\.pdf$/, '')}.jpg`,
					imageAlt: guide.title,
					shape: 'cover',
					title: guide.title,
					body: guide.note,
					cta: { label: 'Download free', href: guideHref(guide) },
					link: { label: 'All free guides', href: '/guides' }
				})
			: null,
		askDavid: card('promo', {
			id: 'ask-david',
			label: 'Ask David',
			title: 'Have a question for David?',
			body: 'Submit it to be answered on Seeing Greene.',
			cta: { label: 'Ask your question', href: '/ask' }
		}),
		btcf: card('promo', {
			id: 'better-than-cash-flow',
			label: 'Better Than Cash Flow',
			image: '/guides/covers/better-than-cash-flow-ultimate-guide.jpg',
			imageAlt: 'Better Than Cash Flow guide cover',
			shape: 'cover',
			title: 'Cash flow is one of eight ways a rental pays you',
			body: 'Count the equity, paydown, tax savings and growth too, at your market’s real rates.',
			cta: { label: 'Run Better Than Cash Flow', href: '/analyze/better-than-cash-flow' }
		}),
		books: card('promo', {
			id: 'davids-books',
			label: 'David’s books',
			title: 'The big ideas from David’s books',
			body: BOOKS.join(' · '),
			cta: { label: 'Read the summaries', href: '/learn/books' }
		}),
		management: card('promo', {
			id: 'getaway-management',
			label: 'Coast to Coast Getaways',
			title: 'Thinking about a short or mid-term rental?',
			body: 'Coast to Coast Getaways furnishes and manages stays for owners. Get a management quote.',
			cta: {
				label: 'Get a management quote',
				href: 'https://coasttocoastgetaways.com',
				external: true
			},
			note: COMPANY_NOTE
		})
	};
}

export const getawayTile = () =>
	card('promo', {
		id: 'getaway',
		label: 'Property of the week · Coast to Coast Getaways',
		title: 'This week’s featured stay',
		body: 'Furnished short and mid-term stays managed by Coast to Coast Getaways.',
		cta: { label: 'See the stay', href: 'https://coasttocoastgetaways.com', external: true },
		note: COMPANY_NOTE
	});
