import { SITE_ORIGIN } from '#lib/seo/site.js';
import { sitePaths } from '#lib/sitemap.js';
import { readApi } from '#lib/server/pages/firstLoad.js';

const escape = (s) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function articles(fetch) {
	const all = await readApi(fetch, '/sitemap/articles');
	const { body } = all.body ? all : await readApi(fetch, '/articles');
	return (body?.articles ?? [])
		.filter((a) => a.slug)
		.map((a) => ({ path: `/news/${a.slug}`, updated: a.updated_at }));
}

async function threads(fetch) {
	const { body } = await readApi(fetch, '/sitemap/posts');
	return (body?.posts ?? []).map((p) => ({ path: `/forums/${p.id}`, updated: p.updated_at }));
}

const entry = ({ path, updated }) =>
	`\t<url><loc>${escape(SITE_ORIGIN + path)}</loc>${updated ? `<lastmod>${escape(updated)}</lastmod>` : ''}</url>`;

export async function GET({ fetch }) {
	const written = await Promise.all([articles(fetch), threads(fetch)]);
	const entries = [...sitePaths().map((path) => ({ path })), ...written.flat()];
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(entry).join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' }
	});
}
