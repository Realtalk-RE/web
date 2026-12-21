import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../../tests/support/visitor.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];

for (const { name, width, height } of SIZES) {
	test.describe(`your property on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test('runs a sample deal, starts another, and closes to the calculator', async ({ page }) => {
			await visitAsGuest(page);
			await open(page, '/analyze/property');
			const run = page.getByRole('button', { name: 'Run the numbers' });
			await expect(run).toBeDisabled();

			await page.getByRole('button', { name: /Try a sample deal/ }).click();
			await expect(run).toBeEnabled();
			await run.click();

			await expect(page.getByRole('heading', { name: 'Your numbers' })).toBeVisible();
			await expect(page.getByText('Cash on cash')).toBeVisible();
			await expect(page.getByText('Cap rate')).toBeVisible();
			const sideways = await page.evaluate(
				() => document.documentElement.scrollWidth > document.documentElement.clientWidth
			);
			expect(sideways).toBe(false);

			await page.getByRole('button', { name: 'Do another calculation' }).click();
			await expect(page.getByLabel('Property address')).toHaveValue('');
			await expect(page.getByLabel(/Purchase price/)).toHaveValue('');
			await expect(page.getByRole('button', { name: 'Run the numbers' })).toBeDisabled();

			await page.getByRole('button', { name: /Try a sample deal/ }).click();
			await page.getByRole('button', { name: 'Run the numbers' }).click();
			await page.getByRole('link', { name: 'Close' }).click();
			await expect(page).toHaveURL(/\/analyze\/cash-flow$/);
		});
	});
}
