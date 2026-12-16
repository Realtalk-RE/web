import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'mobile, one feed', width: 390, height: 900, feeds: 1 },
	{ name: 'laptop, two feeds', width: 1200, height: 900, feeds: 2 },
	{ name: 'wide, three feeds', width: 1600, height: 900, feeds: 3 }
];

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		test('shows News, Tools and Details as titled panels', async ({ page }) => {
			await page.goto('/');
			for (const label of ['News', 'Tools', 'Details']) {
				await expect(page.getByRole('region', { name: `${label} feed` })).toBeAttached();
			}
		});

		test('lays the three feeds out in the right number of columns', async ({ page }) => {
			await page.goto('/');
			await expect(page.locator('.feed__columns')).toHaveAttribute(
				'data-feeds',
				String(size.feeds)
			);
			await expect(page.locator('.feed__group')).toHaveCount(size.feeds);
			await expect(page.locator('.feed__board')).toHaveCount(0);
		});

		test('each feed filter opens a menu that starts with All', async ({ page }) => {
			await page.goto('/');
			for (const label of ['News', 'Tools', 'Details']) {
				await page.getByRole('button', { name: new RegExp(`Show in ${label}`) }).click();
				await expect(page.getByRole('option').first()).toHaveText(/All/);
				await page.keyboard.press('Escape');
			}
		});

		test('the spanning widget crosses the feeds', async ({ page }) => {
			await page.goto('/');
			const span = page.locator('.feed__span').first();
			if (!(await span.isVisible())) test.skip(true, 'rates are not published');
			const spanBox = await span.boundingBox();
			const feedsBox = await page.locator('.feed__columns').boundingBox();
			expect(spanBox.x).toBeCloseTo(feedsBox.x, 0);
			expect(spanBox.width).toBeCloseTo(feedsBox.width, 0);
		});

		test('has no sideways page scroll', async ({ page }) => {
			await page.goto('/');
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}
