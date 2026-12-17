import { expect, test } from '@playwright/test';

const post = (n) => ({
	id: `p${n}`,
	handle: `user${n}`,
	avatar_url: '',
	category: 'multifamily',
	city_label: 'Austin',
	sentiment: '',
	body: `Server post number ${n} about rent`,
	created_at: new Date(Date.now() - n * 60000).toISOString(),
	reactions: {},
	replies: 1,
	reposts: 0,
	shares: 0,
	views: 0
});

const feed = (page, n) => page.getByRole('region', { name: `Feed ${n}`, exact: true });

test.describe('every feed mixes forums, tool cards and keeps loading', () => {
	test.use({ viewport: { width: 1600, height: 900 } });

	test('each feed fills from sample posts when the server has none', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.goto('/');
		for (const n of [1, 2, 3]) {
			await expect(feed(page, n).locator('.rt-post-card').first()).toBeVisible();
		}
	});

	test('real posts show up in the feeds', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) =>
			route.fulfill({ json: { posts: Array.from({ length: 6 }, (_, i) => post(i + 1)) } })
		);
		await page.goto('/');
		await expect(page.getByText('Server post number 1 about rent')).toBeVisible();
	});

	test('a feed loads more when scrolled on its own', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.goto('/');
		const first = feed(page, 1);
		const cards = first.locator('.rt-post-card');
		await expect(cards.first()).toBeVisible();
		const before = await cards.count();
		await first.evaluate((el) => el.scrollTo(0, el.scrollHeight));
		await expect.poll(() => cards.count()).toBeGreaterThan(before);
		expect(await page.evaluate(() => scrollY)).toBeLessThan(200);
	});

	test('tool cards sit inside the feeds, not in a column of their own', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.goto('/');
		await expect(page.getByRole('region', { name: 'Tools feed' })).toHaveCount(0);
		const toolCards = page.locator('.feed__col aside[aria-label]').filter({
			has: page.getByRole('button', {
				name: /Open the calculators|Build your portfolio|Compare cities|Vote on a deal/
			})
		});
		await expect.poll(() => toolCards.count()).toBeGreaterThan(0);
	});
});

test.describe('feed breakpoints', () => {
	for (const { width, feeds } of [
		{ width: 390, feeds: 1 },
		{ width: 1023, feeds: 1 },
		{ width: 1024, feeds: 2 },
		{ width: 1199, feeds: 2 },
		{ width: 1200, feeds: 3 },
		{ width: 1440, feeds: 3 },
		{ width: 1920, feeds: 3 }
	]) {
		test(`home at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__col')).toHaveCount(feeds);
		});

		test(`topic page at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/topics/rates');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__col')).toHaveCount(feeds);
		});
	}
});
