import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.addInitScript(() => {
		localStorage.setItem(
			'rt_analyze_properties',
			JSON.stringify([
				{
					address: '12 Elm St, Phoenix, AZ 85001',
					price: '300000',
					rent: '2400',
					details: null,
					savedAt: '2026-12-01T10:00:00Z'
				}
			])
		);
	});
});

test('the Watchlist side menu is open by default, previews a home and stays hidden once hidden', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const rail = page.getByRole('region', { name: 'Watchlist', exact: true });
	const home = rail.getByRole('link', { name: /12 Elm St/ });
	await expect(home).toBeVisible();
	await home.hover();
	await expect(page.getByText('0.80%')).toBeVisible();
	await page.mouse.move(400, 700);
	await expect(page.getByText('0.80%')).toBeHidden();

	await rail.getByRole('button', { name: 'Hide Watchlist' }).click();
	const tab = page
		.getByRole('navigation', { name: 'Deal funnel', exact: true })
		.getByRole('link', { name: 'Watchlist' });
	await expect(tab).toHaveAttribute('aria-expanded', 'false');
	await open(page, '/services');
	await expect(tab).toHaveAttribute('aria-expanded', 'false');
	await tab.click();
	await expect(tab).toHaveAttribute('aria-expanded', 'true');
	await expect(home).toBeVisible();
	await expect(page).toHaveURL(/\/services$/);
});

test('the preview card moves a home into Analyze', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const rail = page.getByRole('region', { name: 'Watchlist', exact: true });
	await rail.getByRole('link', { name: /12 Elm St/ }).hover();
	await page.getByTitle('Move to Analyze').click();
	await expect(page.getByRole('group', { name: 'Analyze, 1 deal' })).toBeVisible();
	await expect(rail.getByText('Add a home you’re keeping an eye on.')).toBeVisible();
});

test('on a phone the Watchlist tab opens the Watchlist', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/deals');
	await page
		.getByRole('navigation', { name: 'Deal funnel', exact: true })
		.getByRole('link', { name: 'Watchlist' })
		.click();
	await expect(page).toHaveURL(/\/watchlist$/);
});

test('the desktop header has no Menu tab', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const sections = page.getByRole('navigation', { name: 'Sections' });
	await expect(sections.getByRole('button', { name: 'Watchlist' })).toBeVisible();
	await expect(sections.getByRole('button', { name: 'Menu' })).toHaveCount(0);
});

test('on a phone the menu button opens the drawer, and Escape closes it', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/deals');
	const drawer = page.locator('.rail-drawer--open');
	await page.getByRole('button', { name: 'Menu', exact: true }).click();
	await expect(drawer).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawer).toHaveCount(0);
});
