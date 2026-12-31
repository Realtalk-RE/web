import { featureOn } from '#lib/features.js';
import { MACRO_PAGES } from '#lib/macro/macro.js';
import { SOCIALS } from '#lib/podcasts/media.js';

export const SECTIONS = [
	{ id: 'feed', label: 'Feed', href: '/', icon: 'today' },
	{ id: 'people', label: 'People', href: '/people', icon: 'people' },
	{ id: 'forums', label: 'Forums', href: '/forums', icon: 'chat' },
	{ id: 'analyze', label: 'Calculators', href: '/analyze', icon: 'calculator' },
	{ id: 'estimators', label: 'Estimates', href: '/estimators', icon: 'chart' },
	{ id: 'doors', label: 'Deal funnel', href: '/deals', icon: 'key' },
	{ id: 'watchlist', label: 'Watchlist', href: '/watchlist', icon: 'bookmark' },
	{ id: 'map', label: 'Map', href: '/map/markets', icon: 'map' },
	{ id: 'learn', label: 'Learn', href: '/learn', icon: 'graduation-cap' },
	{ id: 'podcasts', label: 'Podcasts/Media', href: '/podcasts', icon: 'mic' },
	{ id: 'blog', label: 'Blog', href: '/blog', icon: 'book' },
	{ id: 'events', label: 'Events', href: '/events', icon: 'calendar' },
	{ id: 'macro', label: 'Macro', href: '/macro', icon: 'globe' }
];

export const SITE_MAP = { label: 'Site map', href: '/site-map', icon: 'layers' };

export const ADMIN_MAP = { label: 'Admin site map', href: '/admin' };

export const DEAL_STAGES = [
	{ id: 'analyze', label: 'Analyze' },
	{ id: 'offer', label: 'Offer' },
	{ id: 'escrow', label: 'Escrow' },
	{ id: 'prep', label: 'Post closing' }
];

export const MAP_TABS = [
	{ id: 'markets', label: 'Markets', href: '/map/markets' },
	{ id: 'map', label: 'Map', href: '/map' },
	{ id: 'compare', label: 'Compare', href: '/map/markets/compare' },
	{ id: 'recommended', label: 'RealTalk Recommends', href: '/map/markets/recommended' }
];

export const ESTIMATORS = [
	{ id: 'estimates', label: 'Estimates', href: '/estimators', icon: 'chart' },
	{ id: 'rent', label: 'Rent estimator', short: 'Rent', href: '/estimators/rent', icon: 'home' },
	{
		id: 'rehab',
		label: 'Rehab estimator',
		short: 'Rehab',
		href: '/analyze/rehab',
		icon: 'receipt'
	},
	{ id: 'arv', label: 'ARV estimator', short: 'ARV', href: '/estimators/arv', icon: 'tag' },
	{ id: 'expenses', label: 'Expenses', href: '/estimators/expenses', icon: 'currency-dollar' },
	{ id: 'closing-costs', label: 'Closing costs', href: '/estimators/closing-costs', icon: 'bank' },
	{ id: 'capex', label: 'Capex', href: '/estimators/capex', icon: 'wrench' },
	{ id: 'utilities', label: 'Utilities', href: '/estimators/utilities', icon: 'waves' }
];

export const FUNNEL_TABS = [
	{ id: 'pipeline', label: 'My pipeline', href: '/deals', icon: 'grid' },
	{ id: 'my-doors', label: 'My doors', href: '/portfolio', icon: 'home' },
	{ id: 'services', label: 'Support services', href: '/services', icon: 'briefcase' },
	{ id: 'watchlist', label: 'Watchlist', href: '/watchlist', icon: 'eye' }
];

const calc = (id, label) => ({ label, href: `/analyze/${id}` });

const MENU_ITEMS = {
	map: [
		{ label: 'Markets', href: '/map/markets' },
		{ label: 'Map', href: '/map' },
		{ label: 'Compare cities on the map', href: '/map?compare=AUS' },
		{ label: 'Discover markets', href: '/markets' },
		{ label: 'Compare markets', href: '/map/markets/compare' },
		{ label: 'RealTalk Recommends', href: '/map/markets/recommended' }
	],
	analyze: [
		calc('cash-flow', 'Cash flow'),
		{ label: 'BRRRR', href: '/analyze/cash-flow?method=brrrr' },
		{ label: 'Flip', href: '/analyze/cash-flow?method=flip' },
		{ label: 'House hack', href: '/analyze/cash-flow?method=house-hack' },
		{ label: '2–4 units', href: '/analyze/cash-flow?method=small-multifamily' },
		{ label: 'Short-term rental', href: '/analyze/cash-flow?method=short-term' },
		{ label: 'Mid-term rental', href: '/analyze/cash-flow?method=mid-term' },
		{ label: 'Section 8', href: '/analyze/cash-flow?method=section-8-cash-flow' },
		calc('look-it-up', 'Look up a property'),
		calc('build-a-portfolio', 'Build a portfolio'),
		calc('saved', 'Saved calculations')
	],
	estimators: ESTIMATORS.map(({ label, href }) => ({ label, href })),
	doors: [
		{ label: 'My pipeline', href: '/deals' },
		...DEAL_STAGES.map((stage) => ({
			label: stage.label,
			href: `/deals/stage/${stage.id}`,
			step: true
		})),
		{ label: 'My doors', href: '/portfolio' },
		{ label: 'Support services', href: '/services' },
		{ label: 'Wishlist', href: '/wishlist' }
	],
	learn: [
		{ label: 'Your learning path', href: '/learn' },
		{ label: 'Ways to invest', href: '/learn/strategies' },
		{ label: 'Analyzing a deal', href: '/learn/deal-analysis' },
		{ label: 'Financing', href: '/learn/financing' },
		{ label: 'Economics', href: '/learn/economics' },
		{ label: 'Construction', href: '/learn/construction' },
		{ label: 'Property management', href: '/learn/property-management' }
	],
	forums: [{ label: 'All forums', href: '/forums' }],
	people: [
		{ label: 'All people', href: '/people' },
		{ label: 'Members near you', href: '/people?near=me' },
		{ label: 'Agents', href: '/people?show=agent' },
		{ label: 'Lenders', href: '/people?show=lender' },
		{ label: 'Contractors', href: '/people?show=contractor' },
		{ label: 'Property managers', href: '/people?show=manager' }
	],
	events: [
		{ label: 'All events', href: '/events' },
		{ label: 'Events near you', href: '/events?show=near' }
	],
	macro: MACRO_PAGES.map(({ label, href }) => ({ label, href })),
	podcasts: [
		{ label: 'All episodes', href: '/podcasts' },
		{ label: 'Books', href: '/podcasts?tab=books' },
		{ label: 'Freebies', href: '/podcasts?tab=freebies' },
		{ label: 'The Greene Room (live)', href: '/live' },
		{ label: 'Behind the Shine', href: '/behind-the-shine' }
	],
	blog: [
		{ label: 'Articles', href: '/blog' },
		{ label: 'Podcast episodes', href: '/blog?tab=podcasts' }
	]
};

const within = (path, root) => path === root || path.startsWith(`${root}/`);

export function activeSection(path) {
	if (path === '/' || within(path, '/news') || within(path, '/topics')) return 'feed';
	if (['/doors', '/deals', '/services', '/portfolio'].some((root) => within(path, root))) {
		return 'doors';
	}
	if (within(path, '/estimators') || within(path, '/analyze/rehab')) return 'estimators';
	if (within(path, '/map') || within(path, '/homes')) return 'map';
	return SECTIONS.find((s) => s.href !== '/' && within(path, s.href))?.id ?? '';
}

export const PAGES = {
	map: { label: 'Map', href: '/map' },
	research: { label: 'Research markets', href: '/map/markets' },
	doors: { label: 'My doors', href: '/portfolio' },
	guides: { label: 'Free guides', href: '/guides' },
	ask: { label: 'Ask David', href: '/ask' },
	prices: { label: 'What did you pay?', href: '/prices' },
	trust: { label: 'How we check', href: '/trust' },
	managers: { label: 'Manager reviews', href: '/managers' },
	start: { label: 'Get started', href: '/start' },
	mentorship: { label: 'Mentorship', href: '/mentorship' },
	beta: { label: 'About the beta', href: '/beta' },
	membership: { label: 'RealTalk Plus', href: '/membership' },
	privacy: { label: 'Privacy', href: '/privacy' },
	terms: { label: 'Terms', href: '/terms' },
	promise: { label: 'Our promise', href: '/promise' },
	companies: { label: 'Our companies', href: '/podcasts?tab=partners' }
};

export function profilePath(handle) {
	return handle ? `/profile/${encodeURIComponent(handle)}` : '/me/profile';
}

export function withInviteCount(sections, count) {
	if (!count) return sections;
	return sections.map((s) => (s.id === 'doors' ? { ...s, label: `${s.label} · ${count}` } : s));
}

const section = (id) => SECTIONS.find((s) => s.id === id);

export function footerColumns({ beta = false } = {}) {
	return [
		{
			title: 'Read',
			links: [
				section('feed'),
				section('forums'),
				section('podcasts'),
				section('people'),
				section('events')
			]
		},
		{
			title: 'Tools',
			links: [
				PAGES.map,
				PAGES.research,
				section('analyze'),
				section('estimators'),
				section('doors'),
				section('watchlist'),
				section('learn'),
				section('macro'),
				PAGES.guides,
				PAGES.ask,
				PAGES.prices
			]
		},
		{
			title: 'Trust',
			links: [
				PAGES.trust,
				PAGES.managers,
				PAGES.start,
				PAGES.mentorship,
				...(beta ? [PAGES.beta] : []),
				PAGES.membership
			]
		},
		{ title: 'Follow David', links: SOCIALS.map(({ name, href }) => ({ label: name, href })) }
	].map((column) => ({
		...column,
		links: column.links.map(({ label, href }) => ({ label, href }))
	}));
}

export const LEGAL_LINKS = [
	PAGES.privacy,
	PAGES.terms,
	PAGES.promise,
	PAGES.companies,
	{ label: SITE_MAP.label, href: SITE_MAP.href }
];

export function moreLinks({ feedback = null } = {}) {
	return [
		PAGES.guides,
		PAGES.mentorship,
		PAGES.trust,
		...(feedback ? [{ label: 'Send feedback', href: feedback }] : []),
		PAGES.terms,
		PAGES.privacy
	];
}

export const MENU = SECTIONS.filter((s) => MENU_ITEMS[s.id]).map((s) => ({
	...s,
	items: MENU_ITEMS[s.id]
}));

export const MENU_EXTRAS = [
	...(featureOn('rates') ? [{ label: 'Today’s rates', href: '/rates' }] : []),
	PAGES.guides,
	PAGES.ask,
	PAGES.mentorship,
	PAGES.prices,
	PAGES.managers,
	PAGES.trust,
	PAGES.membership
];
