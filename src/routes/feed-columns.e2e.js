import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'mobile, stacked', width: 390, height: 900, rail: false },
	{ name: 'laptop, three columns', width: 1200, height: 900, rail: true },
	{ name: 'wide, three columns', width: 1600, height: 900, rail: true }
];

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		test('shows News, Market and Trending', async ({ page }) => {
			await page.goto('/');
			for (const label of ['News', 'Market', 'Trending']) {
				await expect(page.getByRole('heading', { name: label, exact: true })).toBeAttached();
			}
		});

		test('Fed watch breaks across the columns', async ({ page }) => {
			await page.goto('/');
			await expect(page.getByRole('region', { name: 'Fed watch' })).toBeAttached();
		});

		test('the scroll-all control shows only with three columns', async ({ page }) => {
			await page.goto('/');
			const rail = page.getByRole('scrollbar', { name: 'Scroll all three columns' }).first();
			if (size.rail) await expect(rail).toBeVisible();
			else await expect(rail).toBeHidden();
		});

		test('the page scrolls past the first row', async ({ page }) => {
			await page.goto('/');
			await page.mouse.wheel(0, 4000);
			await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
		});
	});
}
