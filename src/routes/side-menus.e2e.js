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
		.getByRole('navigation', { name: 'Deals', exact: true })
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

test('on a phone the Watchlist tab opens its page', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/deals');
	await page
		.getByRole('navigation', { name: 'Deals', exact: true })
		.getByRole('link', { name: 'Watchlist' })
		.click();
	await expect(page).toHaveURL(/\/deals\/watchlist$/);
});

test('Menu slides in under the top bar with the profile first, and closes on Escape, outside clicks and links', async ({
	page
}) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const button = page
		.getByRole('navigation', { name: 'Sections' })
		.getByRole('button', { name: 'Menu' });
	const drawer = page.getByRole('complementary', { name: 'Menu' });
	await button.click();
	await expect(drawer).toBeVisible();
	await expect(drawer.getByRole('button', { name: 'Log in' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(drawer).toBeHidden();
	await button.click();
	await expect(drawer).toBeVisible();
	await page.mouse.click(1000, 500);
	await expect(drawer).toBeHidden();
	await button.click();
	await drawer.getByRole('link', { name: 'Support services' }).click();
	await expect(page).toHaveURL(/\/services$/);
	await expect(drawer).toBeHidden();
});
