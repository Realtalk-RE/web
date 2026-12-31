import { expect, test } from '@playwright/test';

const articles = Array.from({ length: 12 }, (_, n) => ({
	id: `00000001-0000-4000-8000-0000000000${10 + n}`,
	headline: `Home sales story number ${n}`,
	dek: 'What changed this week.',
	topic_label: 'Market',
	author: 'Staff',
	time: 'Today',
	date: new Date(Date.now() - n * 3600000).toISOString(),
	image: '/design/homes/indy-duplex.svg',
	body: []
}));

async function open(page, held) {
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
	await page.route('**/api/v1/articles**', async (route) => {
		await held;
		await route.fulfill({ json: { articles } });
	});
	await page.goto('/');
}

for (const width of [390, 1440]) {
	test.describe(`the feed at ${width}px`, () => {
		test.use({ viewport: { width, height: 900 } });

		test('shows the skeletons of its own cards while it loads', async ({ page }) => {
			let arrive;
			await open(page, new Promise((resolve) => (arrive = resolve)));
			const loading = page.locator('.feed-mix:has([aria-label="Loading stories"])').first();
			await expect(loading.locator('.rt-feed-item .rt-skeleton--block').first()).toBeVisible();
			await expect(loading.locator('.rt-post-card .rt-skeleton--circle')).toBeVisible();
			arrive();
			await expect(page.locator('a.rt-feed-item', { hasText: 'Home sales' }).first()).toBeVisible();
			await expect(page.locator('.feed-mix [aria-label="Loading stories"]')).toHaveCount(0);
		});

		test('compares before and after by keyboard and by drag', async ({ page }) => {
			await open(page);
			const handle = page.getByRole('slider', { name: 'Compare before and after' });
			await expect(async () => {
				await page.evaluate(() => {
					for (const column of document.querySelectorAll('.feed__col')) {
						column.scrollTo(0, column.scrollHeight);
					}
					scrollTo(0, document.body.scrollHeight);
				});
				await handle.focus({ timeout: 500 });
			}).toPass();
			await handle.press('ArrowRight', { timeout: 2000 });
			await expect(handle).toHaveAttribute('aria-valuenow', '55');
			const stage = page.locator('.rt-before-after');
			await stage.scrollIntoViewIfNeeded();
			const box = await stage.boundingBox();
			await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5);
			await page.mouse.down();
			await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5, { steps: 4 });
			await page.mouse.up();
			await expect(handle).toHaveAttribute('aria-valuenow', /^(19|20|21)$/);
		});
	});
}
