import { PAGES, SECTIONS, activeSection } from '#lib/nav.js';

const LIMIT = 8;
const SKIPPED = /^\/(auth|share|start|welcome|learn\/play)(\/|$)/;
const NAMED = [
	['/portfolio', 'My doors'],
	['/doors', 'My doors'],
	['/watchlist', 'Watchlist'],
	['/services', 'Support services'],
	['/me', 'your profile']
];

const within = (path, root) => path === root || path.startsWith(`${root}/`);
const hrefOf = (url) => url.pathname + url.search + url.hash;
const areaOf = (path) => activeSection(path) || path.split('/')[1];

export function placeName(path, title = '') {
	const named = NAMED.find(([root]) => within(path, root))?.[1];
	if (named) return named;
	const section = SECTIONS.find((s) => s.id === activeSection(path));
	if (section) return section.label;
	const listed = Object.values(PAGES).find((p) => p.href.split('?')[0] === path);
	return listed?.label ?? (title.split(/ [·—|] /)[0].trim() || 'the last page');
}

export function follow(trail, { from, to, title = '', type = 'link' }) {
	if (!from || !to || SKIPPED.test(from.pathname) || SKIPPED.test(to.pathname)) return trail;
	const last = trail.at(-1);
	const area = areaOf(to.pathname);
	if (last?.href === hrefOf(to)) return trail.slice(0, -1);
	if (area === areaOf(from.pathname)) return trail;
	if (type === 'popstate' && last && areaOf(last.href.split(/[?#]/)[0]) === area)
		return trail.slice(0, -1);
	return [...trail, { href: hrefOf(from), label: placeName(from.pathname, title), area }].slice(
		-LIMIT
	);
}

export const returnFor = (trail, path) =>
	trail.at(-1)?.area === areaOf(path) ? trail.at(-1) : null;
