import { sitePaths } from '#lib/sitemap.js';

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
	const paths = sitePaths(await articlePaths(fetch));
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `\t<url><loc>${escape(url.origin + p)}</loc></url>`).join('\n')}
</urlset>
`;
	return new Response(body, {
		headers: { 'content-type': 'application/xml', 'cache-control': 'public, max-age=3600' }
	});
}
