import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../tests/support/visitor.js';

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

const LAST_BUTTON = { guest: 'Subscribe', member: 'Your squad' };

for (const [who, visit] of [
	['guest', visitAsGuest],
	['member', visitAsMember]
]) {
	for (const width of [768, 1024, 1440]) {
		test(`the search field sits in the center of the top bar for a ${who} at ${width}px`, async ({
			page
		}) => {
			await page.setViewportSize({ width, height: 900 });
			await visit(page);
			await open(page, '/deals');
			const header = page.getByRole('banner');
			const field = await header.getByPlaceholder('Search RealTalk').boundingBox();
			const bar = await header.boundingBox();
			expect(Math.abs(field.x + field.width / 2 - (bar.x + bar.width / 2))).toBeLessThan(1);
			const account = header.getByRole('button', {
				name: who === 'guest' ? 'Sign in' : 'Your account'
			});
			expect((await account.boundingBox()).x).toBeGreaterThan(field.x + field.width);

			const logo = await header.getByRole('link', { name: 'realtalk home' }).boundingBox();
			const last = await header.getByRole('button', { name: LAST_BUTTON[who] }).boundingBox();
			const left = logo.x - bar.x;
			const right = bar.x + bar.width - (last.x + last.width);
			expect(left).toBeLessThan(33);
			expect(Math.abs(left - right)).toBeLessThan(1);
		});
	}
}

test('on a computer a guest sees sign in and no account picture', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const header = page.getByRole('banner');
	await expect(header.getByRole('button', { name: 'Sign in' })).toBeVisible();
	await expect(header.getByRole('button', { name: 'Your account' })).toHaveCount(0);
});

test('on a phone there is no side menu, and search opens over the whole screen', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/deals');
	await expect(page.getByRole('button', { name: 'Menu', exact: true })).toHaveCount(0);
	const button = page.getByRole('button', { name: 'Search', exact: true });
	const signIn = page.getByRole('banner').getByRole('button', { name: 'Sign in' });
	const spot = await button.boundingBox();
	const space = (await signIn.boundingBox()).x - (spot.x + spot.width);
	expect(space).toBeGreaterThan(0);
	expect(space).toBeLessThan(16);
	await button.click();
	const search = page.getByRole('dialog', { name: 'Search', exact: true });
	await expect(search.getByRole('combobox', { name: 'Search' })).toBeFocused();
	await expect.poll(() => search.boundingBox()).toEqual({ x: 0, y: 0, width: 390, height: 844 });
	await search.getByRole('button', { name: 'Close search' }).click();
	await expect(search).toHaveCount(0);
	await expect(page).toHaveURL(/\/deals$/);
});

test('on a phone the header sends a guest to sign in and shows a member their picture', async ({
	page,
	context
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/deals');
	const header = page.getByRole('banner');
	await expect(header.getByRole('link', { name: 'Your profile' })).toHaveCount(0);
	await header.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();

	const member = await context.newPage();
	await member.setViewportSize({ width: 390, height: 844 });
	await visitAsMember(member);
	await open(member, '/deals');
	const picture = member.getByRole('banner').getByRole('link', { name: 'Your profile' });
	await expect(picture.getByRole('img').or(picture.locator('img')).first()).toBeVisible();
	await expect(member.getByRole('banner').getByRole('button', { name: 'Sign in' })).toHaveCount(0);
	const search = member.getByRole('button', { name: 'Search', exact: true });
	const spot = await search.boundingBox();
	const space = (await picture.boundingBox()).x - (spot.x + spot.width);
	expect(space).toBeGreaterThan(0);
	expect(space).toBeLessThan(16);
});

test('on a phone the picked pill fill slides over from the last one', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/topics/market');
	const pills = page.locator('.rt-sub-menu__rail').first();
	await page.evaluate(() => {
		window.glides = [];
		const animate = Element.prototype.animate;
		Element.prototype.animate = function (frames, options) {
			if (this.matches('[data-thumb]')) window.glides.push(frames[0].transform);
			return animate.call(this, frames, options);
		};
	});
	await pills.getByRole('link', { name: 'Rates' }).click();
	await expect(page).toHaveURL(/\/topics\/rates$/);
	await expect.poll(() => page.evaluate(() => window.glides.length)).toBe(1);
	expect(await page.evaluate(() => window.glides[0])).toMatch(/^translateX\(-\d/);
});
