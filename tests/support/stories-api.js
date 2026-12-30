import { createServer } from 'node:http';

export const ARTICLE_ID = '44444444-4444-4444-8444-444444444444';
export const ARTICLE_SLUG = `phoenix-rents-rise-${ARTICLE_ID}`;
export const THREAD_ID = '11111111-1111-4111-8111-111111111111';
export const QUIET_ID = '55555555-5555-4555-8555-555555555555';
export const REPLY_ID = '22222222-2222-4222-8222-222222222222';
const UPDATED = '2026-12-12T09:00:00Z';

const article = {
	id: ARTICLE_ID,
	slug: ARTICLE_SLUG,
	topic_label: 'Market',
	headline: 'Phoenix rents rise',
	dek: 'Rents are up for a fourth month.',
	author: 'RealTalk Staff',
	outlet: 'Test Wire',
	time: '2d',
	date: 'Dec 10, 2026',
	sources_href: 'https://news.test/story',
	read_minutes: 1,
	body: [
		{
			layout: 'stack',
			parts: [
				{ text: 'Landlords in Phoenix raised rents again.' },
				{ image: { url: 'https://cdn.test/cover.jpg', alt: 'Homes in Phoenix' } }
			]
		}
	]
};

const post = (id, body, extra = {}) => ({
	id,
	handle: 'sofia_firsttime',
	avatar_url: '',
	category: 'single-family',
	city_label: '',
	sentiment: '',
	body,
	created_at: '2026-12-10T10:00:00Z',
	edited: false,
	reactions: { like: 3 },
	replies: 0,
	reposts: 0,
	shares: 0,
	views: 0,
	mine: false,
	...extra
});

const answers = {
	[`/articles/${ARTICLE_SLUG}`]: { article },
	[`/articles/old-headline-${ARTICLE_ID}`]: { article },
	'/articles': { articles: [article] },
	[`/posts/${THREAD_ID}`]: {
		post: post(THREAD_ID, 'I have $40k saved. Should I buy a duplex first?', { replies: 1 })
	},
	[`/posts/${THREAD_ID}/replies`]: {
		replies: [
			post(REPLY_ID, 'Yes, live in one side and rent the other.', {
				parent_id: THREAD_ID,
				handle: 'johnny_h'
			})
		]
	},
	[`/posts/${QUIET_ID}`]: { post: post(QUIET_ID, 'Closed today.') },
	[`/posts/${QUIET_ID}/replies`]: { replies: [] },
	'/sitemap/articles': { articles: [{ slug: ARTICLE_SLUG, updated_at: UPDATED }] },
	'/sitemap/posts': { posts: [{ id: THREAD_ID, updated_at: UPDATED }] }
};

export function serveStories(port) {
	createServer((req, res) => {
		const { pathname } = new URL(req.url, 'http://localhost');
		const body = pathname === '/' ? {} : answers[pathname.replace('/api/v1', '')];
		const missing = pathname.includes('/articles/') ? 'article not found' : 'not found';
		res.writeHead(body ? 200 : 404, { 'content-type': 'application/json' });
		res.end(JSON.stringify(body ?? { error: missing }));
	}).listen(port);
}
