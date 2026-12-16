export const SECTIONS = [
	{ id: 'feed', label: 'Feed', href: '/', icon: 'today' },
	{ id: 'map', label: 'Map', href: '/map', icon: 'map' },
	{ id: 'analyze', label: 'Calculators', href: '/analyze', icon: 'calculator' },
	{ id: 'doors', label: 'My doors', href: '/portfolio', icon: 'key' },
	{ id: 'deals', label: 'Deals', href: '/deals', icon: 'briefcase' },
	{ id: 'learn', label: 'Learn', href: '/learn', icon: 'graduation-cap' },
	{ id: 'podcasts', label: 'Podcasts', href: '/podcasts', icon: 'podcasts' }
];

const within = (path, root) => path === root || path.startsWith(`${root}/`);

export function activeSection(path) {
	if (path === '/' || within(path, '/news') || within(path, '/topics')) return 'feed';
	if (within(path, '/doors')) return 'doors';
	return SECTIONS.find((s) => s.href !== '/' && within(path, s.href))?.id ?? '';
}

export const PAGES = {
	research: { label: 'Research markets', href: '/map#research' },
	guides: { label: 'Free guides', href: '/guides' },
	people: { label: 'People', href: '/people' },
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
				PAGES.research,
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
		PAGES.people,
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
