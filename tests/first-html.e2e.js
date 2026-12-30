import { expect, test } from '@playwright/test';
import { ARTICLE_ID, ARTICLE_SLUG, QUIET_ID, REPLY_ID, THREAD_ID } from './support/stories-api.js';

const SITE = 'http://localhost:4175';
const PUBLIC = 'https://www.realtalkrealestate.com';
const NO_SIGN_IN = 'Clerk keys are missing';
const NOINDEX = '<meta name="robots" content="noindex"/>';

test.use({ baseURL: SITE });

const structured = (html) =>
	JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);

const withoutScripts = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '');

async function read(request, path) {
	const res = await request.get(path);
	expect(res.status()).toBe(200);
	return res.text();
}

test('a story arrives whole, before any script runs', async ({ request }) => {
	const html = await read(request, `/news/${ARTICLE_SLUG}`);
	expect(html.match(/<title>/g)).toHaveLength(1);
	expect(html).toContain('<title>Phoenix rents rise · RealTalk</title>');
	expect(html).toContain('name="description" content="Rents are up for a fourth month."');
	expect(html).toContain(`rel="canonical" href="${PUBLIC}/news/${ARTICLE_SLUG}"`);
	expect(html).toContain('property="og:image" content="https://cdn.test/cover.jpg"');
	expect(html).not.toContain(NOINDEX);
	expect(withoutScripts(html)).toContain('Landlords in Phoenix raised rents again.');
	expect(structured(html)).toMatchObject({
		'@type': 'NewsArticle',
		headline: 'Phoenix rents rise',
		datePublished: '2026-12-10',
		isBasedOn: 'https://news.test/story',
		isAccessibleForFree: true
	});
});

test('a story arrives in the layout of the device that asked', async ({ request }) => {
	const layout = async (agent) =>
		(await request.get(`/news/${ARTICLE_SLUG}`, { headers: { 'user-agent': agent } })).text();
	expect(await layout('Mozilla/5.0 (iPhone) Mobile/15E148')).toContain('rt-reader--phone');
	expect(await layout('Mozilla/5.0 (Macintosh)')).toContain('rt-reader--thread');
});

test('a thread arrives with its replies, before any script runs', async ({ request }) => {
	const html = await read(request, `/forums/${THREAD_ID}`);
	expect(html.match(/<title>/g)).toHaveLength(1);
	expect(html).toContain('<title>Should I buy a duplex first? · RealTalk</title>');
	expect(html).toContain(`rel="canonical" href="${PUBLIC}/forums/${THREAD_ID}"`);
	expect(html).not.toContain(NOINDEX);
	expect(withoutScripts(html)).toContain('I have $40k saved.');
	expect(withoutScripts(html)).toContain('Yes, live in one side and rent the other.');
	expect(structured(html)).toMatchObject({
		'@type': 'DiscussionForumPosting',
		headline: 'Should I buy a duplex first?',
		author: { name: 'sofia_firsttime' },
		commentCount: 1,
		comment: [{ url: `${PUBLIC}/forums/${REPLY_ID}`, author: { name: 'johnny_h' } }]
	});
});

test('a thread nobody answered stays out of search', async ({ request }) => {
	expect(await read(request, `/forums/${QUIET_ID}`)).toContain(NOINDEX);
});

test('missing pages are real 404s and old headlines move for good', async ({ request }) => {
	const gone = '99999999-9999-4999-8999-999999999999';
	expect((await request.get(`/news/gone-${gone}`)).status()).toBe(404);
	expect((await request.get(`/forums/${gone}`)).status()).toBe(404);
	const moved = await request.get(`/news/old-headline-${ARTICLE_ID}`, { maxRedirects: 0 });
	expect(moved.status()).toBe(301);
	expect(moved.headers().location).toBe(`/news/${ARTICLE_SLUG}`);
});

test('the sitemap lists every story and answered thread with its last change', async ({
	request
}) => {
	const xml = await read(request, '/sitemap.xml');
	for (const path of [`/news/${ARTICLE_SLUG}`, `/forums/${THREAD_ID}`])
		expect(xml).toContain(
			`<url><loc>${PUBLIC}${path}</loc><lastmod>2026-12-12T09:00:00Z</lastmod></url>`
		);
});

for (const width of [390, 1440])
	for (const path of [`/news/${ARTICLE_SLUG}`, `/forums/${THREAD_ID}`])
		test(`${path.split('/')[1]} wakes up cleanly at ${width}px`, async ({ page }) => {
			const faults = [];
			page.on('pageerror', ({ message }) => {
				if (!message.includes(NO_SIGN_IN)) faults.push(message);
			});
			await page.setViewportSize({ width, height: 900 });
			await page.goto(path);
			await page.waitForTimeout(1500);
			await expect(page.getByText(/Landlords in Phoenix|live in one side/)).toHaveCount(1);
			expect(faults).toEqual([]);
		});
