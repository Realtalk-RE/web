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
	const panel = page.locator('aside').filter({ has: rail });
	await expect(panel).toHaveAttribute('inert');
	await open(page, '/services');
	const show = page.getByRole('button', { name: 'Show Watchlist panel' });
	await expect(show).toBeVisible();
	await expect(panel).toHaveAttribute('inert');
	await show.click();
	await expect(panel).not.toHaveAttribute('inert');
	await expect(home).toBeVisible();
	await expect(show).toHaveCount(0);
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

for (const width of [390, 1440]) {
	test(`Watchlist opens everything Track had, inside the Deal funnel, at ${width}px`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/deals');
		const tab = page
			.getByRole('navigation', { name: 'Deal funnel', exact: true })
			.getByRole('link', { name: 'Watchlist' });
		await tab.click();
		await expect(page).toHaveURL(/\/track$/);
		await expect(tab).toHaveAttribute('aria-current', 'page');
		await expect(page.getByRole('heading', { name: 'Watchlist', level: 1 })).toBeVisible();
		const house = page.getByRole('row').filter({ hasText: '12 Elm St' });
		await expect(page.getByRole('columnheader')).toHaveText([
			/Name/,
			'Contact',
			'Number',
			'Email',
			/Last contacted/,
			'Notes'
		]);
		await expect(house).toContainText('Phoenix, AZ 85001');
		await expect(house).not.toContainText('$');
		await house.getByRole('button', { name: /^12 Elm St.*Open details$/ }).click();
		const details = page.getByRole('dialog', { name: 'House details' });
		for (const part of ['Contact', 'Numbers', 'Follow up']) {
			await expect(details.getByRole('region', { name: part, exact: true })).toBeVisible();
		}
		await details.getByRole('button', { name: 'Add the listing agent' }).click();
		await details.getByLabel('Name', { exact: true }).fill('Sam Sample');
		await details.getByRole('button', { name: 'Save contact' }).click();
		await details.getByRole('button', { name: 'Tomorrow' }).click();
		await page.keyboard.press('Escape');
		await expect(details).toBeHidden();
		await expect(house).toContainText('Sam Sample');
		await expect(house).toContainText('Agent');
		await house.getByRole('button', { name: /^Contact for/ }).click();
		const nameBox = await house.getByLabel('Name', { exact: true }).boundingBox();
		const photo = await house.getByRole('button', { name: /Open details$/ }).boundingBox();
		expect(nameBox.x).toBeGreaterThanOrEqual(Math.max(0, photo.x + photo.width));
		expect(nameBox.x + nameBox.width).toBeLessThanOrEqual(width);
		await house.getByRole('button', { name: 'Owner' }).click();
		await house.getByRole('button', { name: 'Save', exact: true }).click();
		await expect(house).toContainText('Owner');
		const fill = async (column, label, text) => {
			await house.getByRole('button', { name: new RegExp(`^${column} for`) }).click();
			await house.getByLabel(label, { exact: true }).fill(text);
		};
		await fill('Number', 'Number', '555-0100');
		await page.keyboard.press('Enter');
		await fill('Email', 'Email', 'sam@example.com');
		await fill('Last contacted', 'Last contacted', '2026-12-01');
		await fill('Notes', 'Notes', 'Wants a quick close');
		await page.getByRole('heading', { name: 'Watchlist', level: 1 }).click();
		await page.reload();
		for (const text of [
			'Sam Sample',
			'Owner',
			'555-0100',
			'sam@example.com',
			'Dec 1, 2026',
			'Wants a quick close'
		]) {
			await expect(house).toContainText(text);
		}
		const sections = page.getByRole('navigation', { name: 'Sections' }).first();
		await expect(sections.getByRole('link', { name: 'Track', exact: true })).toHaveCount(0);
		const spill = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(spill).toBeLessThanOrEqual(0);
	});
}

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
	await drawer.getByRole('link', { name: 'Watchlist' }).click();
	await expect(page).toHaveURL(/\/track$/);
	await expect(drawer).toBeHidden();
});
