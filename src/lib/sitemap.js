import { foldsIntoCashFlow } from '../routes/analyze/cashFlowHref.js';
import { calculators } from '#lib/calculators/index.js';
import { markets } from '#lib/market/markets.js';
import { topics } from '#lib/topics.js';
import { TOPICS as constructionTopics } from '#lib/learn/construction.js';
import { LIBRARY } from '#lib/learn/library.js';

export const STATIC_PATHS = [
	'/',
	'/analyze',
	'/forums',
	'/people',
	'/events',
	'/podcasts',
	'/blog',
	'/map',
	'/markets',
	'/prices',
	'/polls',
	'/managers',
	'/membership',
	'/guides',
	'/ask',
	'/learn',
	'/learn/construction',
	'/beta',
	'/mentorship',
	'/behind-the-shine',
	'/promise',
	'/trust',
	'/start',
	'/privacy',
	'/terms'
];

export function sitePaths() {
	const paths = [
		...STATIC_PATHS,
		...calculators.filter((c) => !foldsIntoCashFlow(c.id)).map((c) => `/analyze/${c.id}`),
		...markets.map((m) => `/markets/${m.code}`),
		...topics.map((t) => `/topics/${t.id}`),
		...constructionTopics.map((t) => `/learn/construction/${t.id}`),
		...LIBRARY.flatMap((s) => [`/learn/${s.id}`, ...s.topics.map((t) => `/learn/${s.id}/${t.id}`)])
	];
	return [...new Set(paths)];
}

export function parentPath(path, known) {
	const parts = path.split('/').filter(Boolean);
	while (parts.length > 1) {
		parts.pop();
		const candidate = `/${parts.join('/')}`;
		if (known.has(candidate)) return candidate;
	}
	return path === '/' ? null : '/';
}
