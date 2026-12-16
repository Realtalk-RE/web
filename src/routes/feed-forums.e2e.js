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

const forums = (page) => page.getByRole('region', { name: 'Forums', exact: true });

test.describe('forums keep loading in the Details feed', () => {
	test.use({ viewport: { width: 1600, height: 900 } });

	test('fills from sample posts when the server has none', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.goto('/');
		await expect(forums(page).locator('.rt-post-card').first()).toBeVisible();
	});

	test('loads more posts as the page scrolls', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) =>
			route.fulfill({ json: { posts: Array.from({ length: 10 }, (_, i) => post(i + 1)) } })
		);
		await page.goto('/');
		const cards = forums(page).locator('.rt-post-card');
		await expect(cards.first()).toBeVisible();
		const before = await cards.count();
		await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
		await expect.poll(() => cards.count()).toBeGreaterThan(before);
	});

	test('shows real posts alongside the samples', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [post(1)] } }));
		await page.goto('/');
		await expect(forums(page).getByText('Server post number 1 about rent')).toBeVisible();
	});
});

test.describe('feed breakpoints', () => {
	for (const { width, feeds } of [
		{ width: 390, feeds: 1 },
		{ width: 1023, feeds: 1 },
		{ width: 1024, feeds: 2 },
		{ width: 1439, feeds: 2 },
		{ width: 1440, feeds: 3 },
		{ width: 1920, feeds: 3 }
	]) {
		test(`home at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__group')).toHaveCount(feeds);
		});

		test(`topic page at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/topics/rates');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__group')).toHaveCount(feeds);
		});
	}
});
