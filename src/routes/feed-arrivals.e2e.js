import { expect, test } from '@playwright/test';

for (const width of [390, 1440])
	test(`posts that arrive wait in a pill, then show at the top at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.clock.install();
		await page.addInitScript(() => {
			window.Clerk = {
				status: 'ready',
				loaded: true,
				session: null,
				user: null,
				load: () => Promise.resolve(),
				addListener: (listener) =>
					listener({ client: {}, session: null, user: null, organization: null })
			};
		});
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.route('**/api/v1/articles**', (route) => route.fulfill({ json: { articles: [] } }));
		await page.goto('/');
		await expect(page.locator('.rt-post-card').first()).toBeVisible();
		const pill = page.getByRole('button', { name: /^Show \d+ posts?$/ });
		await expect(pill).toHaveCount(0);
		await page.clock.fastForward(21_000);
		await expect(pill).toHaveText(/Show 1 post$/);
		await page.clock.fastForward(46_000);
		await page.clock.fastForward(46_000);
		await expect(pill).toHaveText(/Show 3 posts$/);
		await expect(pill.locator('.rt-avatar')).toHaveCount(3);
		const promo = page.getByRole('dialog').getByRole('button', { name: 'Cancel' });
		if (await promo.count()) await promo.click();
		await page.evaluate(() => {
			for (const feed of document.querySelectorAll('[data-feeds-inside]')) feed.scrollTo(0, 900);
			window.scrollTo(0, 900);
		});
		await expect(pill).toBeInViewport();
		const box = await pill.boundingBox();
		expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(12);
		await pill.click();
		await expect(pill).toHaveCount(0);
		await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
		await expect(page.locator('.rt-post-card').first()).toContainText('now');
		await expect(page.locator('.rt-post-card').first()).toBeInViewport();
	});
