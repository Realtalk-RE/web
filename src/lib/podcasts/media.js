import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';

export const MEDIA_TABS = [
	{ id: 'podcasts', label: 'Podcasts', icon: 'podcasts' },
	{ id: 'books', label: 'Books', icon: 'book' },
	{ id: 'freebies', label: 'Freebies', icon: 'download' },
	{ id: 'social', label: 'Social media', icon: 'chat' },
	{ id: 'partners', label: 'Partners', icon: 'people' }
];

export const mediaTab = (id) => (MEDIA_TABS.some((tab) => tab.id === id) ? id : MEDIA_TABS[0].id);

const SCENES = { niagara: '/books/scene-niagara.webp', sunrise: '/books/scene-sunrise.webp' };

const book = (id, name, note, more = {}) => ({
	id,
	name,
	note,
	author: 'David Greene',
	href: `/learn/books/${id}`,
	cover: `/books/${id}.webp`,
	scene: SCENES.niagara,
	...more
});

const TABLET_COVER = { ratio: 3 / 4, scale: 0.94 };

export const BOOKS = [
	book(
		'long-distance-real-estate-investing',
		'Long-Distance Real Estate Investing',
		'Buy where the numbers work, not where you live',
		{ spineTitle: 'Long-Distance Investing', spine: '#3c82c0', ink: '#ffffff' }
	),
	book('brrrr', 'BRRRR', 'Buy, rehab, rent, refinance, repeat', {
		spine: '#33424f',
		ink: '#6cb8ee',
		scene: SCENES.sunrise
	}),
	book('pillars-of-wealth', 'Pillars of Wealth', 'Defense, offense and investing', {
		spine: '#ece7da',
		ink: '#7a5a12',
		...TABLET_COVER
	}),
	book('better-than-cash-flow', 'Better Than Cash Flow', 'Every way real estate makes you money', {
		spine: '#1f4f82',
		ink: '#ffffff',
		scene: SCENES.sunrise,
		buy: { label: 'Buy on Amazon', href: 'https://www.amazon.com/dp/B0F244Q32L' }
	}),
	book(
		'the-sneaky-rental-strategy',
		'The Sneaky Rental Strategy',
		'House hack your way to a portfolio',
		{
			cover: '',
			spine: '#0f1f4d',
			ink: '#f6d565',
			buy: { label: 'SneakyRental.com', href: 'https://sneakyrental.com' }
		}
	),
	book('sold', 'Sold', 'Top Producer Series: how agents win clients', {
		spine: '#d40000',
		ink: '#ffffff',
		scene: SCENES.sunrise,
		...TABLET_COVER
	}),
	book('skill', 'Skill', 'Top Producer Series: the skills of a great agent', {
		spine: '#2f74b3',
		ink: '#ffffff',
		...TABLET_COVER
	}),
	book('scale', 'Scale', 'Top Producer Series: grow past yourself', {
		spine: '#17803a',
		ink: '#ffffff',
		scene: SCENES.sunrise,
		...TABLET_COVER
	})
];

export const SOCIALS = [
	{
		id: 'instagram',
		name: 'Instagram',
		handle: '@davidgreene24',
		icon: 'photo',
		href: 'https://www.instagram.com/davidgreene24/'
	},
	{
		id: 'youtube',
		name: 'YouTube',
		handle: '@davidgreene24',
		icon: 'play',
		href: 'https://www.youtube.com/@davidgreene24'
	},
	{
		id: 'tiktok',
		name: 'TikTok',
		handle: '@OfficialDavidGreene',
		icon: 'video',
		href: 'https://www.tiktok.com/@OfficialDavidGreene'
	},
	{
		id: 'facebook',
		name: 'Facebook',
		handle: '@davidgreene24',
		icon: 'people',
		href: 'https://www.facebook.com/davidgreene24'
	},
	{
		id: 'x',
		name: 'X',
		handle: '@davidgreene24',
		icon: 'chat',
		href: 'https://x.com/davidgreene24'
	},
	{
		id: 'linkedin',
		name: 'LinkedIn',
		handle: 'David Greene',
		icon: 'briefcase',
		href: 'https://www.linkedin.com/in/davidgreene24'
	}
];

export const PARTNERS = [
	{
		id: 'one-brokerage',
		name: 'The One Brokerage',
		text: 'Home loans for buyers and investors: primary residence, conventional, FHA, VA, DSCR, hard money and HELOC.',
		fine: `${COMPANY_NOTE} ${LENDING_NOTICE}`,
		more: 'You will see it on loan questions in the calculators and on Mortgage Monday.',
		logo: '/partners/one-brokerage.png',
		label: 'Talk to a loan officer',
		href: 'https://www.theonebrokerage.com'
	},
	{
		id: 'coast-to-coast',
		name: 'Coast to Coast Getaways',
		text: 'Furnished short and mid-term stays, and management for owners.',
		fine: COMPANY_NOTE,
		more: 'You will see it on the short-term and mid-term rental calculators.',
		logo: '/partners/coast-to-coast.webp',
		label: 'Visit Coast to Coast',
		href: 'https://coasttocoastgetaways.com'
	},
	{
		id: 'spartan-league',
		name: 'The Spartan League',
		text: 'A faith group for disciples, led by David. Weekly Zoom call on Thursdays at 5 PM Pacific, Scripture study and a Discord community.',
		logo: '/partners/spartan-league.webp',
		label: 'Join The Spartan League',
		href: 'https://spartanleague.com'
	},
	{
		id: 'mastermind',
		name: 'The DG Mastermind',
		text: 'A paid membership group for investors who want to work with David directly: weekly group calls, deal reviews, portfolio architecture and mindset coaching.',
		fine: COMPANY_NOTE,
		more: 'It is listed on the Mentorship page.',
		logo: '/brand/dg-mastermind-lion.png',
		label: 'See the mastermind',
		href: 'https://davidgreenemastermind.com'
	}
];
