import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };

test('the phone sub menu marks the current page and its filter opens the full list', async ({
	page
}) => {
	await page.setViewportSize(PHONE);
	await visitAsGuest(page);
	await open(page, '/map/markets/compare');
	const menu = page.getByRole('navigation', { name: 'Map', exact: true });
	await expect(menu.getByRole('link', { name: 'Compare' })).toHaveAttribute('aria-current', 'page');
	await menu.getByRole('button', { name: 'All of Map' }).click();
	const sheet = page.getByRole('dialog', { name: 'Map', exact: true });
	await expect(sheet.getByRole('link', { name: 'Compare' })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await sheet.getByRole('link', { name: 'Markets', exact: true }).click();
	await expect(page).toHaveURL(/\/map\/markets$/);
	await expect(sheet).toBeHidden();
});

test('a long sub menu can be searched', async ({ page }) => {
	await page.setViewportSize(PHONE);
	await visitAsGuest(page);
	await open(page, '/analyze/cash-flow');
	await page.getByRole('button', { name: 'All of Calculators' }).click();
	const sheet = page.getByRole('dialog', { name: 'Calculators' });
	await sheet.getByRole('searchbox').fill('section');
	await expect(sheet.locator('li')).toHaveCount(1);
	await sheet.getByRole('button', { name: 'Section 8' }).click();
	await expect(
		page
			.getByRole('navigation', { name: 'Calculators' })
			.getByRole('button', { name: 'Section 8', pressed: true })
	).toBeVisible();
});

test('desktop keeps its own tabs', async ({ page }) => {
	await page.setViewportSize(DESKTOP);
	await visitAsGuest(page);
	await open(page, '/map/markets/compare');
	await expect(page.getByRole('button', { name: 'All of Map' })).toBeHidden();
	await expect(
		page.getByRole('navigation', { name: 'Map' }).getByRole('link', { name: 'Compare' })
	).toBeVisible();
});
