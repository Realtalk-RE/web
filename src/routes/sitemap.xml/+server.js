import { calculators } from '#lib/calculators/index.js';
import { markets } from '#lib/market/markets.js';
import { topics } from '#lib/topics.js';
import { TOPICS as constructionTopics } from '#lib/learn/construction.js';
import { LIBRARY } from '#lib/learn/library.js';

const STATIC_PATHS = [
	'/',
	'/analyze',
	'/forums',
	'/podcasts',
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
	'/learn/markets',
	'/beta',
	'/mentorship',
	'/behind-the-shine',
	'/companies',
	'/promise',
	'/trust',
	'/start',
	'/privacy',
	'/terms'
];

const escape = (s) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function articlePaths(fetch) {
	try {
		const res = await fetch('/api/v1/articles');
		if (!res.ok) return [];
		const body = await res.json();
		return (body.articles ?? []).filter((a) => a.slug).map((a) => `/news/${a.slug}`);
	} catch {
		return [];
	}
}

export async function GET({ url, fetch }) {
	const paths = [
		...STATIC_PATHS,
		...calculators.map((c) => `/analyze/${c.id}`),
		...markets.map((m) => `/markets/${m.code}`),
		...topics.map((t) => `/topics/${t.id}`),
		...constructionTopics.map((t) => `/learn/construction/${t.id}`),
		...LIBRARY.flatMap((s) => [`/learn/${s.id}`, ...s.topics.map((t) => `/learn/${s.id}/${t.id}`)]),
		...(await articlePaths(fetch))
	];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...new Set(paths)].map((p) => `\t<url><loc>${escape(url.origin + p)}</loc></url>`).join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' }
	});
}
