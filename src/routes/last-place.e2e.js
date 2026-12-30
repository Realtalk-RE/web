import { expect, test } from '@playwright/test';

const SCROLLED = 600;
const hydrated = (page) =>
	expect
		.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('rt-last-place'))?.href))
		.toBeTruthy();
const scrollY = (page) => page.evaluate(() => Math.round(window.scrollY));

async function leaveFrom(context, path, y = 0) {
	const page = await context.newPage();
	await page.goto(path);
	await hydrated(page);
	if (y) {
		await page.evaluate((top) => window.scrollTo(0, top), y);
		await expect.poll(() => scrollY(page)).toBe(y);
	}
	await page.close({ runBeforeUnload: true });
}

test('opening the site returns to the last page and scroll position', async ({ context }) => {
	await leaveFrom(context, '/privacy', SCROLLED);
	const page = await context.newPage();
	await page.goto('/');
	await expect(page).toHaveURL(/\/privacy$/);
	await expect.poll(() => scrollY(page)).toBe(SCROLLED);
});

test('the Feed stays reachable after returning to the last page', async ({ context }) => {
	await leaveFrom(context, '/learn');
	const page = await context.newPage();
	await page.goto('/');
	await expect(page).toHaveURL(/\/learn$/);
	await page.goto('/');
	await hydrated(page);
	expect(new URL(page.url()).pathname).toBe('/');
	await page.reload();
	expect(new URL(page.url()).pathname).toBe('/');
	await expect(page.getByRole('region', { name: 'Jump back in' })).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Start here' })).toHaveCount(0);
});

test('a reload keeps the scroll position', async ({ page }) => {
	await page.goto('/privacy');
	await hydrated(page);
	await page.evaluate((top) => window.scrollTo(0, top), SCROLLED);
	await page.reload();
	await expect.poll(() => scrollY(page)).toBe(SCROLLED);
});

test('a direct link opens that page from the top', async ({ context }) => {
	await leaveFrom(context, '/privacy', SCROLLED);
	const page = await context.newPage();
	await page.goto('/terms');
	await hydrated(page);
	await expect(page).toHaveURL(/\/terms$/);
	expect(await scrollY(page)).toBe(0);
});

test('sign in and missing pages are never returned to', async ({ context }) => {
	await leaveFrom(context, '/learn');
	const signIn = await context.newPage();
	await signIn.goto('/auth');
	await signIn.waitForLoadState('load');
	await signIn.close({ runBeforeUnload: true });
	const back = await context.newPage();
	await back.goto('/');
	await expect(back).toHaveURL(/\/learn$/);
	await back.goto('/no-such-page');
	await expect.poll(() => back.evaluate(() => localStorage.getItem('rt-last-place'))).toBeNull();
	await back.close({ runBeforeUnload: true });
	const fresh = await context.newPage();
	await fresh.goto('/');
	await hydrated(fresh);
	expect(new URL(fresh.url()).pathname).toBe('/');
});
