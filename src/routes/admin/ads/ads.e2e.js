import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../../../tests/support/visitor.js';

const REPORT = '**/api/v1/review/house-ads?days=*';
const AD_ID = '11111111-1111-4111-8111-111111111111';
const NEW_ID = '22222222-2222-4222-8222-222222222222';

const sampleAd = (extra = {}) => ({
	id: AD_ID,
	sponsor: 'Better Guests',
	headline: 'Know who’s booking your rental',
	body: 'See each guest’s profile and score before you say yes.',
	cta: 'Get early access',
	url: 'https://www.better-guests.com',
	image: '/ads/better-guests-request.webp',
	placements: ['feed', 'short_term'],
	status: 'active',
	created_at: '2026-12-01T00:00:00Z',
	views: 1500,
	clicks: 30,
	...extra
});

async function mockEditor(page, { holdDays } = {}) {
	const writes = [];
	const windows = [];
	const ads = [sampleAd()];
	const held = [];
	await visitAsMember(page);
	await page.route(REPORT, (route) => {
		const days = Number(new URL(route.request().url()).searchParams.get('days'));
		windows.push(days);
		const json = {
			window_days: days,
			ads: structuredClone(ads),
			days: Array.from({ length: days }, (_, i) => ({
				day: new Date(Date.UTC(2026, 11, 21 - days + 1 + i)).toISOString().slice(0, 10),
				views: 50,
				clicks: 1
			}))
		};
		if (days === holdDays) return held.push(() => route.fulfill({ json }));
		return route.fulfill({ json });
	});
	const saveWrite = (route) => {
		const request = route.request();
		const path = new URL(request.url()).pathname.replace('/api/v1/review/house-ads', '');
		writes.push({ method: request.method(), path, body: request.postDataJSON() });
		if (request.method() !== 'POST') {
			const ad = ads.find(({ id }) => path.startsWith(`/${id}`));
			Object.assign(ad, request.postDataJSON());
			return route.fulfill({ status: 204 });
		}
		const created = sampleAd({
			...request.postDataJSON(),
			id: NEW_ID,
			status: 'paused',
			views: 0,
			clicks: 0
		});
		ads.push(created);
		return route.fulfill({ status: 201, json: created });
	};
	await page.route('**/api/v1/review/house-ads', saveWrite);
	await page.route('**/api/v1/review/house-ads/**', saveWrite);
	return { writes, windows, held };
}

const row = (page, headline) => page.getByRole('listitem').filter({ hasText: headline });

test('signed-out visitors are asked to sign in', async ({ page }) => {
	await visitAsGuest(page);
	await open(page, '/admin/ads');
	await expect(page.getByText('Sign in to see this page')).toBeVisible();
	await expect(page.getByRole('button', { name: 'New ad' })).toHaveCount(0);
});

test('members who are not editors see no ads or numbers', async ({ page }) => {
	await visitAsMember(page);
	await page.route(REPORT, (route) => route.fulfill({ status: 403, json: { error: 'no' } }));
	await open(page, '/admin/ads');
	await expect(page.getByText('This account isn’t an editor')).toBeVisible();
	await expect(page.getByRole('button', { name: 'New ad' })).toHaveCount(0);
});

test('editors see totals, each ad’s numbers, and can change the period', async ({ page }) => {
	const { windows } = await mockEditor(page);
	await open(page, '/admin/ads');
	const results = page.getByRole('region', { name: 'Results' });
	await expect(results.getByRole('definition')).toHaveText(['1,500', '30', '2%']);
	await expect(row(page, 'Know who’s booking your rental')).toContainText(
		'1,500 views · 30 clicks · 2% click rate'
	);
	await results.getByRole('button', { name: '7 days' }).click();
	await expect(results.getByRole('definition')).toHaveText(['350', '7', '2%']);
	expect(windows).toEqual([30, 7]);
});

test('editors can write a new ad with a live preview', async ({ page }) => {
	const { writes } = await mockEditor(page);
	await open(page, '/admin/ads');
	await page.getByRole('button', { name: 'New ad' }).click();
	const form = page.getByRole('region', { name: 'New ad' });
	await form.getByLabel(/^Headline/).fill('A sample headline');
	await form.getByLabel(/^Text/).fill('A sample line.');
	await form.getByLabel(/^Link/).fill('https://example.com');
	await form.getByRole('button', { name: 'Otter family' }).click();
	await form.getByRole('button', { name: 'Short-term calculator' }).click();
	const preview = form.getByRole('group', { name: 'Preview' });
	await expect(preview).toContainText('A sample headline');
	await expect(preview.getByRole('img')).toHaveAttribute('src', '/ads/better-guests-otter.webp');
	await form.getByRole('button', { name: 'Save ad' }).click();
	await expect(form).toHaveCount(0);
	await expect(row(page, 'A sample headline')).toContainText('Paused');
	expect(writes).toEqual([
		{
			method: 'POST',
			path: '',
			body: {
				sponsor: 'Better Guests',
				headline: 'A sample headline',
				body: 'A sample line.',
				cta: 'Learn more',
				url: 'https://example.com',
				image: '/ads/better-guests-otter.webp',
				placements: ['feed', 'short_term']
			}
		}
	]);
});

test('editors can edit, pause and resume an ad', async ({ page }) => {
	const { writes } = await mockEditor(page);
	await open(page, '/admin/ads');
	await row(page, 'Know who’s booking your rental').getByRole('button', { name: 'Edit' }).click();
	const form = page.getByRole('region', { name: 'Edit ad' });
	await form.getByLabel(/^Headline/).fill('Better words');
	await form.getByRole('button', { name: 'Save ad' }).click();
	await expect(form).toHaveCount(0);
	const ad = row(page, 'Better words');
	await ad.getByRole('button', { name: 'Pause' }).click();
	await expect(ad).toContainText('Paused');
	await ad.getByRole('button', { name: 'Resume' }).click();
	await expect(ad).toContainText('Live');
	expect(writes.map(({ method, path }) => [method, path])).toEqual([
		['PUT', `/${AD_ID}`],
		['PUT', `/${AD_ID}/status`],
		['PUT', `/${AD_ID}/status`]
	]);
	expect(writes[0].body.headline).toBe('Better words');
	expect(writes.slice(1).map(({ body }) => body.status)).toEqual(['paused', 'active']);
});

test('a refused save keeps the words and says why', async ({ page }) => {
	await mockEditor(page);
	await page.route('**/api/v1/review/house-ads', (route) =>
		route.fulfill({ status: 400, json: { error: 'Links must start with https://.' } })
	);
	await open(page, '/admin/ads');
	await page.getByRole('button', { name: 'New ad' }).click();
	const form = page.getByRole('region', { name: 'New ad' });
	await form.getByLabel(/^Headline/).fill('Keep these words');
	await form.getByRole('button', { name: 'Save ad' }).click();
	await expect(form.getByRole('alert')).toHaveText('Links must start with https://.');
	await expect(form.getByLabel(/^Headline/)).toHaveValue('Keep these words');
});

test('a late answer for another period never replaces the newest numbers', async ({ page }) => {
	const { held } = await mockEditor(page, { holdDays: 90 });
	await open(page, '/admin/ads');
	const results = page.getByRole('region', { name: 'Results' });
	await expect(results.getByRole('definition')).toHaveText(['1,500', '30', '2%']);
	await results.getByRole('button', { name: '90 days' }).click();
	await expect.poll(() => held.length).toBe(1);
	await expect(page.getByLabel('Loading your ads')).toBeAttached();
	await results.getByRole('button', { name: '7 days' }).click();
	await expect(results.getByRole('definition')).toHaveText(['350', '7', '2%']);
	await held[0]();
	await page.waitForTimeout(300);
	await expect(results.getByRole('definition')).toHaveText(['350', '7', '2%']);
});

async function mockCalculatorAd(page, ad) {
	const views = [];
	await visitAsMember(page);
	await page.route('**/api/v1/house-ads?placement=short_term', (route) =>
		route.fulfill({ json: { ad } })
	);
	await page.route(`**/api/v1/house-ads/${AD_ID}/view`, (route) => {
		views.push(route.request().postDataJSON());
		return route.fulfill({ status: 204 });
	});
	await page
		.context()
		.route(`**/api/v1/house-ads/${AD_ID}/click?**`, (route) =>
			route.fulfill({ contentType: 'text/html', body: 'Better Guests' })
		);
	return views;
}

const servedAd = {
	...sampleAd(),
	click_path: `/api/v1/house-ads/${AD_ID}/click?placement=short_term`
};

test('the ad counts one view once it has been on screen, and its button opens the tracked link', async ({
	page
}) => {
	const views = await mockCalculatorAd(page, servedAd);
	await open(page, '/analyze/short-term');
	const ad = page.getByRole('complementary', { name: 'Ad from Better Guests' });
	await expect(ad).toBeAttached();
	await page.waitForTimeout(1500);
	expect(views).toEqual([]);
	await ad.scrollIntoViewIfNeeded();
	await expect.poll(() => views).toEqual([{ placement: 'short_term' }]);
	await page.evaluate(() => window.scrollTo(0, 0));
	await ad.scrollIntoViewIfNeeded();
	await page.waitForTimeout(1500);
	expect(views).toHaveLength(1);
	const popup = page.context().waitForEvent('page');
	await ad.getByRole('button', { name: 'Get early access' }).click();
	await expect(await popup).toHaveURL(new RegExp(`${AD_ID}/click\\?placement=short_term$`));
});

test('no live ad leaves no card behind', async ({ page }) => {
	const views = await mockCalculatorAd(page, null);
	await open(page, '/analyze/short-term');
	await expect(page.getByLabel('Loading ad', { exact: true })).toHaveCount(0);
	await expect(page.getByRole('complementary', { name: 'Ad from Better Guests' })).toHaveCount(0);
	expect(views).toEqual([]);
});

test('the home feed shows the ad and counts it for the feed', async ({ page }) => {
	const views = [];
	await visitAsMember(page);
	await page.route('**/api/v1/house-ads?placement=feed', (route) =>
		route.fulfill({
			json: { ad: { ...servedAd, click_path: `/api/v1/house-ads/${AD_ID}/click?placement=feed` } }
		})
	);
	await page.route(`**/api/v1/house-ads/${AD_ID}/view`, (route) => {
		views.push(route.request().postDataJSON());
		return route.fulfill({ status: 204 });
	});
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/');
	const ad = page.getByRole('complementary', { name: 'Ad from Better Guests' });
	await expect(async () => {
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await expect(ad).toBeAttached({ timeout: 500 });
	}).toPass({ timeout: 20000 });
	await ad.scrollIntoViewIfNeeded();
	await expect.poll(() => views).toEqual([{ placement: 'feed' }]);
});
