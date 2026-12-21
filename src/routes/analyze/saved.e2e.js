import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../../tests/support/visitor.js';

const PROPERTIES = [
	{
		address: '1 Oak St, Cleveland, OH 44102',
		price: '150000',
		rent: '1500',
		down: '25',
		rate: '7',
		term: '30',
		tax: '200',
		ins: '100',
		savedAt: '2026-12-10T00:00:00Z'
	},
	{
		address: '2 Elm St, Cleveland, OH 44102',
		price: '200000',
		rent: '2100',
		down: '25',
		rate: '7',
		term: '30',
		tax: '250',
		ins: '120',
		savedAt: '2026-12-11T00:00:00Z'
	}
];

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.addInitScript((list) => {
		if (!localStorage.getItem('rt_analyze_properties')) {
			localStorage.setItem('rt_analyze_properties', JSON.stringify(list));
		}
	}, PROPERTIES);
});

for (const { name, width, height } of SIZES) {
	test.describe(`saved and look it up on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test('compares two saved properties and runs one in the property form', async ({ page }) => {
			await open(page, '/analyze/saved');
			await expect(page.getByText('1 Oak St, Cleveland, OH 44102 · $150,000')).toBeVisible();
			const compare = page.getByRole('button', { name: 'Compare' });
			await compare.nth(0).click();
			await compare.nth(1).click();
			await expect(page.getByRole('heading', { name: 'Side by side' })).toBeVisible();
			await expect(page.getByRole('columnheader', { name: /2 Elm St/ })).toBeVisible();
			const sideways = await page.evaluate(
				() => document.documentElement.scrollWidth > document.documentElement.clientWidth
			);
			expect(sideways).toBe(false);

			await page.getByRole('link', { name: 'Run it' }).first().click();
			await expect(page).toHaveURL(/\/analyze\/property\?saved=/);
			await expect(page.getByRole('textbox', { name: 'Property address' })).toHaveValue(
				/Oak St|Elm St/
			);
			await expect(page.getByRole('button', { name: 'Run the numbers' })).toBeEnabled();
		});

		test('looks up materials prices and moves between the three tabs', async ({ page }) => {
			await open(page, '/analyze/look-it-up');
			await expect(page.getByRole('heading', { name: 'Materials prices' })).toBeVisible();
			const filter = page.getByPlaceholder(/Filter, like/);
			await filter.fill('zzzz-nothing');
			await expect(page.getByText(/Nothing matches/)).toBeVisible();
			await page.getByRole('button', { name: 'Saved' }).click();
			await expect(page).toHaveURL(/\/analyze\/saved$/);
			await page.getByRole('button', { name: 'Your property' }).click();
			await expect(page).toHaveURL(/\/analyze\/property$/);
		});
	});
}
