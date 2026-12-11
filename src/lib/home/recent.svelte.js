const KEY = 'rt-recent';
const MAX_ITEMS = 6;
const SITE_SUFFIX = ' · RealTalk';

const SKIPPED = /^\/(auth|share|start|welcome|membership|billing|staff|ads|sitemap\.xml)(\/|$)/;

const KINDS = [
	{ match: /^\/map(\/|$)/, icon: 'map', kicker: 'Map' },
	{ match: /^\/(analyze|funnel)(\/|$)/, icon: 'calculator', kicker: 'Calculators' },
	{ match: /^\/forums(\/|$)/, icon: 'chat', kicker: 'Forums' },
	{ match: /^\/podcasts(\/|$)/, icon: 'podcasts', kicker: 'Podcast' },
	{ match: /^\/(videos|live)(\/|$)/, icon: 'video', kicker: 'Video' },
	{ match: /^\/(news|topics)(\/|$)/, icon: 'today', kicker: 'Story' },
	{ match: /^\/(learn|guides|mentorship)(\/|$)/, icon: 'graduation-cap', kicker: 'Learn' },
	{ match: /^\/(markets|prices|rates)(\/|$)/, icon: 'growth', kicker: 'Markets' },
	{ match: /^\/(properties|rentals|doors|wishlist)(\/|$)/, icon: 'home', kicker: 'Properties' },
	{ match: /^\/portfolio(\/|$)/, icon: 'briefcase', kicker: 'Portfolio' },
	{ match: /^\/polls(\/|$)/, icon: 'poll', kicker: 'Polls' },
	{ match: /^\/ask(\/|$)/, icon: 'help', kicker: 'Ask David' },
	{ match: /^\/managers(\/|$)/, icon: 'shield', kicker: 'Manager reviews' },
	{ match: /^\/search(\/|$)/, icon: 'search', kicker: 'Search' },
	{ match: /^\/saved(\/|$)/, icon: 'bookmark', kicker: 'Saved' },
	{ match: /^\/me(\/|$)/, icon: 'account', kicker: 'You' }
];

const FALLBACK = { icon: 'link', kicker: 'Page' };

export const recent = $state({ items: [] });
let loaded = false;

function read() {
	try {
		const items = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(items) ? items.filter((i) => i?.href && i?.title && i?.icon) : [];
	} catch {
		return [];
	}
}

function write(items) {
	try {
		localStorage.setItem(KEY, JSON.stringify(items));
	} catch {
		return;
	}
}

export function loadRecent() {
	if (loaded || typeof window === 'undefined') return;
	loaded = true;
	recent.items = read();
}

export function describeRoute(pathname) {
	return KINDS.find((kind) => kind.match.test(pathname)) ?? FALLBACK;
}

export function isTrackable(pathname) {
	return pathname !== '/' && !SKIPPED.test(pathname);
}

export function pageTitle(rawTitle, fallback) {
	const title = rawTitle.endsWith(SITE_SUFFIX) ? rawTitle.slice(0, -SITE_SUFFIX.length) : rawTitle;
	return title && title !== 'RealTalk' ? title : fallback;
}

export function recordVisit(url, rawTitle, now = Date.now()) {
	if (typeof window === 'undefined' || !isTrackable(url.pathname)) return;
	loadRecent();
	const { icon, kicker } = describeRoute(url.pathname);
	const href = `${url.pathname}${url.search}`;
	const entry = { href, icon, kicker, title: pageTitle(rawTitle, kicker), at: now };
	recent.items = [entry, ...recent.items.filter((i) => i.href !== href)].slice(0, MAX_ITEMS);
	write(recent.items);
}
