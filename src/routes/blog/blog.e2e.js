import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../../tests/support/visitor.js';

test.beforeEach(({ page }) => visitAsGuest(page));

const articles = [
	{
		id: '00000001-0000-4000-8000-000000000010',
		slug: 'mortgage-rates-ease-00000001-0000-4000-8000-000000000010',
		headline: 'Mortgage rates ease for a second week',
		dek: 'A small drop, and what it does to a payment.',
		topic_label: 'Rates',
		author: 'RealTalk Staff',
		date: 'Dec 28, 2026',
		body: []
	},
	{
		id: '00000001-0000-4000-8000-000000000011',
		slug: 'short-term-rental-permits-00000001-0000-4000-8000-000000000011',
		headline: 'Houston starts enforcing short-term rental permits',
		dek: 'Listings without one can be taken down.',
		topic_label: 'Policy',
		author: 'RealTalk Staff',
		date: 'Dec 27, 2026',
		body: []
	}
];

for (const width of [390, 1440]) {
	test(`the blog lists the feed's articles at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.route('**/api/v1/articles**', (route) => route.fulfill({ json: { articles } }));
		await open(page, '/blog');
		await expect(page).toHaveURL(/\/blog$/);
		await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
		for (const article of articles) {
			const row = page.locator('main').getByRole('link', { name: article.headline });
			await expect(row).toHaveAttribute('href', `/news/${article.slug}`);
			await expect(row).toContainText(`${article.topic_label} · ${article.date}`);
		}
		const sideways = await page.evaluate(
			() => document.documentElement.scrollWidth > document.documentElement.clientWidth
		);
		expect(sideways).toBe(false);
	});
}

test('the blog offers another try when the articles do not load', async ({ page }) => {
	let working = false;
	await page.route('**/api/v1/articles**', (route) =>
		working ? route.fulfill({ json: { articles } }) : route.fulfill({ status: 503, json: {} })
	);
	await open(page, '/blog');
	const retry = page.getByRole('button', { name: 'Try again' });
	await expect(retry).toBeVisible();
	working = true;
	await retry.click();
	await expect(page.getByRole('link', { name: articles[0].headline }).first()).toBeVisible();
});

for (const width of [390, 1440]) {
	test(`the blog has a podcast area that opens an episode at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.route('**/api/v1/articles**', (route) => route.fulfill({ json: { articles } }));
		await page.route('**/api/v1/podcasts/**', (route) => route.fulfill({ json: { episodes: [] } }));
		await page.route('**/newsletter/subscribe', (route) => route.fulfill({ json: { ok: true } }));
		await open(page, '/blog');
		await page.getByRole('button', { name: 'Podcasts', exact: true }).click();
		await expect(page).toHaveURL(/tab=podcasts/);
		await page.locator('main .blog a').first().click();
		await expect(page).toHaveURL(/\/podcasts\/[\w-]{11}$/);
		const listen = page.getByRole('region', { name: 'Listen on' });
		for (const name of ['Apple Podcasts', 'Spotify', 'YouTube', 'Amazon Music']) {
			await expect(listen.getByRole('link', { name })).toHaveAttribute('href', /^https:/);
		}
		await page.getByRole('link', { name: 'Read the summary' }).click();
		for (const name of ['Summary', 'Key numbers', 'Timestamps', 'Transcript']) {
			await expect(page.getByRole('region', { name, exact: true })).toBeVisible();
		}
		await expect(page.getByRole('link', { name: /^Open the .* calculator$/ })).toHaveAttribute(
			'href',
			/^\/analyze\//
		);
		const signup = page.getByRole('region', { name: 'Email signup' });
		await signup.getByLabel('Email').fill('reader@example.com');
		await signup.getByRole('button', { name: 'Sign up free' }).click();
		await expect(signup.getByRole('status')).toHaveText('You’re in. Watch your inbox.');
		const sideways = await page.evaluate(
			() => document.documentElement.scrollWidth > document.documentElement.clientWidth
		);
		expect(sideways).toBe(false);
	});
}

test('an episode write-up is on the page before any script runs', async ({ request }) => {
	const list = await (await request.get('/blog?tab=podcasts')).text();
	const path = list.match(/\/podcasts\/[\w-]{11}/)[0];
	const html = await (await request.get(path)).text();
	expect(html).toContain('Key numbers');
	expect(html).toContain('Read the transcript');
});
