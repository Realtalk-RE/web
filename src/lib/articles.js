import { cached, forget } from '#lib/cache.js';

export function slugFor(headline, id) {
	const words = String(headline ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, 8);
	return words.length ? `${words.join('-')}-${id}` : String(id);
}

export function idFromSlug(slug) {
	const match = /(?:^|-)([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i.exec(
		slug ?? ''
	);
	return match ? match[1].toLowerCase() : null;
}

const ARTICLE_PICTURE_PATH = '/api/v1/article-images/';

export function pictureOnThisSite(link, origin = globalThis.location?.origin) {
	if (!link || !origin) return link;
	try {
		const parsed = new URL(link);
		if (!parsed.pathname.startsWith(ARTICLE_PICTURE_PATH)) return link;
		return `${origin}${parsed.pathname}`;
	} catch {
		return link;
	}
}

const withSitePicture = (part, origin) =>
	part?.image?.url
		? { ...part, image: { ...part.image, url: pictureOnThisSite(part.image.url, origin) } }
		: part;

function toSections(body, origin) {
	if (!Array.isArray(body)) return [];
	return body
		.filter((section) => Array.isArray(section?.parts))
		.map((section) => ({
			layout: section.layout ?? 'stack',
			parts: section.parts.map((part) => withSitePicture(part, origin))
		}));
}

function coverImage(sections) {
	for (const section of sections) {
		const picture = section.parts.find((part) => part?.image?.url)?.image;
		if (picture) return picture;
	}
	return null;
}

export function toArticle(a, origin) {
	const slug = a.slug || slugFor(a.headline, a.id);
	const body = toSections(a.body, origin);
	const cover = coverImage(body);
	return {
		id: a.id,
		slug,
		topicLabel: a.topic_label,
		headline: a.headline,
		dek: a.dek,
		sentiment: a.sentiment,
		sentimentLabel: a.sentiment_label,
		author: a.author,
		outlet: a.outlet,
		time: a.time,
		sourcesHref: a.sources_href,
		date: a.date,
		body,
		image: cover?.url ?? '',
		imageAlt: cover?.alt ?? '',
		readMinutes: a.read_minutes || 0,
		href: `/news/${slug}`,
		discussionHref: `/news/${slug}/discussion`
	};
}

const PICTURE_TIMEOUT_MS = 8000;

function pictureLoads(url) {
	return new Promise((resolve) => {
		const picture = new Image();
		const timer = setTimeout(() => resolve(false), PICTURE_TIMEOUT_MS);
		const finish = (loaded) => {
			clearTimeout(timer);
			resolve(loaded);
		};
		picture.onload = () => finish(true);
		picture.onerror = () => finish(false);
		picture.src = url;
	});
}

export async function withLoadedPictures(articles) {
	const loaded = await Promise.all(
		articles.map((article) => (article.image ? pictureLoads(article.image) : false))
	);
	return articles.map((article, index) =>
		article.image && !loaded[index] ? { ...article, image: '', imageAlt: '' } : article
	);
}

export async function listArticles() {
	const body = await cached('articles:list', async () => {
		const res = await fetch('/api/v1/articles');
		if (!res.ok) throw new Error('Could not load articles.');
		return res.json();
	});
	return (body.articles ?? []).map((a) => toArticle(a));
}

const OUR_OWN_404 = 'article not found';

export async function getArticle(slug) {
	const id = idFromSlug(slug);
	if (!id) return null;
	const res = await fetch(`/api/v1/articles/${encodeURIComponent(slug)}`);
	if (res.ok) return toArticle((await res.json()).article);
	if (res.status === 404) {
		const body = await res.json().catch(() => ({}));
		if (body?.error === OUR_OWN_404) return null;
	} else if (res.status !== 401) {
		throw new Error('Could not load this story.');
	}
	const articles = await listArticles();
	return articles.find((a) => a.id === id) ?? null;
}

export async function shareStory(title, url = window.location.href) {
	try {
		if (navigator.share) {
			await navigator.share({ title, url });
			return false;
		}
		await navigator.clipboard.writeText(url);
		return true;
	} catch {
		return false;
	}
}

export class ReviewError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

async function reviewRequest(token, method, path, body, url = `/api/v1/review/articles${path}`) {
	const headers = { Authorization: `Bearer ${token}` };
	if (body) headers['Content-Type'] = 'application/json';
	const res = await fetch(url, {
		method,
		headers,
		body: body ? JSON.stringify(body) : undefined
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new ReviewError(data?.error ?? 'Something went wrong.', res.status);
	return data;
}

export async function listReview(token, status) {
	const body = await reviewRequest(token, 'GET', `?status=${encodeURIComponent(status)}`);
	return (body.articles ?? []).map((a) => ({ ...toArticle(a), status: a.status }));
}

export function setReviewStatus(token, id, status) {
	return reviewRequest(token, 'PATCH', `/${encodeURIComponent(id)}`, { status });
}

export async function isEditor(token) {
	if (!token) return false;
	try {
		const body = await reviewRequest(token, 'GET', '', undefined, '/api/v1/review/me');
		return body?.editor === true;
	} catch {
		return false;
	}
}

export function sourceHost(href) {
	try {
		return new URL(href).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
}

export async function deleteArticle(token, id) {
	await setReviewStatus(token, id, 'rejected');
	forget('articles:list');
}

export async function saveArticle(token, id, { topic, headline, dek, body }) {
	const data = await reviewRequest(token, 'PUT', `/${encodeURIComponent(id)}/content`, {
		topic,
		headline,
		dek,
		body
	});
	forget('articles:list');
	return toArticle(data.article);
}

export async function uploadArticleImage(file, token) {
	const form = new FormData();
	form.append('image', file);
	const res = await fetch('/api/v1/review/articles/images', {
		method: 'POST',
		headers: { Authorization: `Bearer ${token}` },
		body: form
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new ReviewError(data?.error ?? 'Could not upload this image.', res.status);
	return { url: data.url };
}
