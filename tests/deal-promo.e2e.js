import { expect, test } from '@playwright/test';
import { ARTICLE_SLUG } from './support/stories-api.js';

test.use({ baseURL: 'http://localhost:4175' });

for (const width of [390, 1440]) {
	test(`the whole Have a deal card opens the deal check at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto(`/news/${ARTICLE_SLUG}`, { waitUntil: 'networkidle' });
		const card = page.locator('.deal-promo');
		await card.scrollIntoViewIfNeeded();
		await expect(page.getByRole('button', { name: 'Check my deal' })).toBeVisible();
		await card.click({ position: { x: 60, y: 80 } });
		await expect(page.getByRole('dialog')).toBeVisible();
	});
}

test('the calculator leans toward the pointer, and stays still with reduced motion', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(`/news/${ARTICLE_SLUG}`, { waitUntil: 'networkidle' });
	const art = page.locator('.deal-promo__art--calculator');
	const transform = () => art.evaluate((el) => getComputedStyle(el).transform);
	await page.locator('.deal-promo').hover({ position: { x: 300, y: 60 } });
	await expect.poll(transform).toContain('matrix3d');
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect.poll(transform).toBe('none');
});
