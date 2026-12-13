export const SECTIONS = [
	{ id: 'feed', label: 'Feed', href: '/' },
	{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' },
	{ id: 'map', label: 'Map', href: '/map' },
	{ id: 'analyze', label: 'Analyze', href: '/analyze' },
	{ id: 'doors', label: 'My doors', href: '/portfolio' },
	{ id: 'deals', label: 'Deals', href: '/deals' },
	{ id: 'learn', label: 'Learn', href: '/learn' }
];

export const PAGES = {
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
	companies: { label: 'Our companies', href: '/companies' }
};

export function withInviteCount(sections, count) {
	if (!count) return sections;
	return sections.map((s) => (s.id === 'deals' ? { ...s, label: `${s.label} · ${count}` } : s));
}

const section = (id) => SECTIONS.find((s) => s.id === id);

export function footerColumns({ beta = false } = {}) {
	return [
		{
			title: 'Read',
			links: [section('feed'), section('podcasts')]
		},
		{
			title: 'Tools',
			links: [
				section('map'),
				section('analyze'),
				section('doors'),
				section('learn'),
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
		}
	].map((column) => ({
		...column,
		links: column.links.map(({ label, href }) => ({ label, href }))
	}));
}

export const LEGAL_LINKS = [PAGES.privacy, PAGES.terms, PAGES.promise, PAGES.companies];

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

export function profilePath(handle) {
	return handle ? `/profile/${encodeURIComponent(handle)}` : '/me/profile';
}
