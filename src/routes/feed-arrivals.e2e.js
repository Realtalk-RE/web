import { expect, test } from '@playwright/test';
import { visitAsGuest } from '../../tests/support/visitor.js';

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
		const started = page.waitForResponse('**/api/v1/research/snapshot**');
		await page.goto('/');
		await started;
		await expect(page.locator('.rt-post-card').first()).toBeVisible();
		const pill = page
			.getByRole('region', { name: 'Feed 1', exact: true })
			.getByRole('button', { name: /^Show \d+ posts?$/ });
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
		const feed = await page.locator('#feed-0').boundingBox();
		expect(Math.abs(box.x + box.width / 2 - (feed.x + feed.width / 2))).toBeLessThan(12);
		await pill.click();
		await expect(pill).toHaveCount(0);
		await expect(page.locator('.rt-post-card').first()).toContainText('now');
		await expect(page.locator('.rt-post-card').first()).toBeInViewport();
	});

test('Fed Watch opens Macro, and its own links still work', async ({ page }) => {
	await visitAsGuest(page);
	await page.goto('/');
	const fed = page.getByRole('region', { name: 'Fed Watch' }).first();
	await expect(fed.getByRole('link', { name: 'Learn how the Fed works' })).toHaveAttribute(
		'href',
		'/learn/the-fed'
	);
	await fed.getByRole('link', { name: 'Learn how the Fed works' }).click({ trial: true });
	await page
		.getByRole('link', { name: 'Fed Watch: open Macro' })
		.first()
		.click({
			position: { x: 40, y: 30 }
		});
	await expect(page).toHaveURL(/\/macro$/);
});
