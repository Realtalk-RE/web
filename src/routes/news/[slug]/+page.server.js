import { redirect } from '@sveltejs/kit';
import { toArticle } from '#lib/articles.js';
import { onPhone, readOrMissing } from '#lib/server/pages/firstLoad.js';

const MOVED = 301;

export async function load({ params, fetch, request, url, isDataRequest }) {
	const phone = onPhone(request.headers);
	if (isDataRequest) return { article: null, phone };
	const body = await readOrMissing(
		fetch,
		`/articles/${encodeURIComponent(params.slug)}`,
		'This story isn’t available. It may have been taken down.'
	);
	if (!body?.article) return { article: null, phone };
	const article = toArticle(body.article, url.origin);
	if (article.slug !== params.slug) redirect(MOVED, `${article.href}${url.search}`);
	return { article, phone, shareImage: article.image, shareType: 'article' };
}
