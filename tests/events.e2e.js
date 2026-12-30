import { expect, test } from '@playwright/test';
import { pageFaults } from '../scripts/page-faults.js';
import { whenLabel } from '../src/lib/connect/meetups.js';
import { open, visitAsMember } from './support/visitor.js';

const SHOTS = process.env.EVENTS_SHOTS;
const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1440, height: 900 };
const DAY_MS = 86_400_000;

const EVENTS = [
	['Phoenix real estate investor meetup', 'Phoenix, AZ', 'Lux Central', '', 3],
	['Fourplex walk-through', 'Phoenix, AZ', 'Garfield Historic District', 'Property tour', 3],
	['Coffee with Cleveland landlords', 'Cleveland, OH', 'Rising Star Coffee', 'Coffee', 6],
	['Dallas house hackers', 'Dallas, TX', 'Ascension Coffee', '', 9],
	['Tampa duplex tour', 'Tampa, FL', 'Seminole Heights', 'Property tour', 12],
	['Atlanta first-time buyers', 'Atlanta, GA', 'Ponce City Market', '', 15],
	['Last month in Phoenix', 'Phoenix, AZ', 'Lux Central', '', -20]
].map(([title, city, spot, type, days], index) => ({
	id: `00000000-0000-4000-8000-00000000000${index}`,
	handle: 'sofia_firsttime',
	avatar_url: '',
	category: 'single-family',
	city_label: city,
	body: [
		`Meetup: ${title}`,
		`City: ${city}`,
		`When: ${whenLabel(new Date(Date.now() + days * DAY_MS).toISOString().slice(0, 10), '18:30')}`,
		`Where: ${spot}`,
		...(type ? [`Type: ${type}`] : [])
	].join('\n'),
	created_at: new Date(Date.now() - 30 * DAY_MS).toISOString(),
	reactions: { like: index + 2 },
	replies: 0,
	mine: false
}));

const eventLink = (within, name) => within.getByRole('link', { name, exact: true });

async function visitEvents(page, size) {
	await page.setViewportSize(size);
	await visitAsMember(page);
	await page.route('**/api/v1/posts?**', (route) => route.fulfill({ json: { posts: EVENTS } }));
	await open(page, '/events');
	await expect(eventLink(page, 'Dallas house hackers')).toBeVisible();
}

const shoot = async (page, name) => {
	if (!SHOTS) return;
	await page.waitForTimeout(700);
	await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

const boxOf = (locator) => locator.evaluate((el) => el.getBoundingClientRect().toJSON());

test('phone keeps the toggle on top and search at the bottom while scrolling', async ({ page }) => {
	await visitEvents(page, PHONE);
	await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
	const search = page.getByRole('button', { name: 'Search events' });
	await expect(search).toBeInViewport({ ratio: 1 });
	expect(await page.evaluate(pageFaults)).toEqual([]);
	await shoot(page, 'phone-top');

	await page.mouse.move(195, 500);
	await page.mouse.wheel(0, 600);
	const bar = page.locator('.events__bar');
	await expect.poll(async () => (await boxOf(bar)).top).toBe(0);
	await expect(search).toBeInViewport({ ratio: 1 });
	await shoot(page, 'phone-scrolled');

	await page.mouse.wheel(0, -120);
	const header = page.locator('.site-header');
	await expect.poll(async () => (await boxOf(header)).top).toBe(0);
	await expect
		.poll(async () => Math.abs((await boxOf(bar)).top - (await boxOf(header)).bottom))
		.toBeLessThan(1);
	await shoot(page, 'phone-scrolled-back');
});

test('phone switching to Past shows the first past event', async ({ page }) => {
	await visitEvents(page, PHONE);
	await page.mouse.move(195, 500);
	await page.mouse.wheel(0, 700);
	await expect.poll(async () => (await boxOf(page.locator('.events__bar'))).top).toBe(0);
	await page.locator('.events__bar').getByRole('button', { name: 'Past' }).click();
	await expect(eventLink(page, 'Last month in Phoenix')).toBeInViewport({ ratio: 1 });
});

test('phone search opens a sheet that finds events only', async ({ page }) => {
	await visitEvents(page, PHONE);
	await page.getByRole('button', { name: 'Search events' }).click();
	const sheet = page.getByRole('dialog', { name: 'Search events' });
	const field = sheet.getByRole('searchbox');
	await expect(field).toBeFocused();
	await shoot(page, 'phone-sheet');
	await field.fill('phoenix');
	await expect(eventLink(sheet, 'Fourplex walk-through')).toBeVisible();
	await expect(eventLink(sheet, 'Dallas house hackers')).toHaveCount(0);
	await shoot(page, 'phone-sheet-results');
	await sheet.getByRole('button', { name: 'Past' }).click();
	await expect(eventLink(sheet, 'Last month in Phoenix')).toBeVisible();
	await field.fill('zzz');
	await expect(sheet.getByText('No events match')).toBeVisible();
	await page.keyboard.press('Escape');
	await page.keyboard.press('Escape');
	await expect(sheet).toBeHidden();
});

test('desktop keeps the view toggle and searches in place', async ({ page }) => {
	await visitEvents(page, DESKTOP);
	await expect(page.getByRole('group', { name: 'View' })).toBeVisible();
	await expect(page.locator('.events__dock')).toBeHidden();
	await expect(page.locator('.events__bar')).toBeHidden();
	expect(await page.evaluate(pageFaults)).toEqual([]);
	await shoot(page, 'desktop');
	await page.getByRole('button', { name: 'Search events' }).click();
	await page.getByRole('searchbox', { name: 'Search events' }).fill('tampa');
	await expect(eventLink(page, 'Dallas house hackers')).toHaveCount(0);
	await expect(eventLink(page, 'Tampa duplex tour')).toBeVisible();
});
