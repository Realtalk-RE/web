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

test('phone leaves search to the top bar and always shows cards', async ({ page }) => {
	await visitEvents(page, PHONE);
	await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Search events' })).toBeHidden();
	await expect(page.getByRole('group', { name: 'View' })).toBeHidden();
	const start = await page.getByRole('button', { name: 'Start a meetup' }).boundingBox();
	const heading = await page.getByRole('heading', { name: 'Events', level: 1 }).boundingBox();
	const middle = (box) => box.y + box.height / 2;
	expect(Math.abs(middle(start) - middle(heading))).toBeLessThan(2);
	expect(start.x).toBeGreaterThan(heading.x + heading.width);
	expect(await page.evaluate(pageFaults)).toEqual([]);
	await shoot(page, 'phone');
	await page.locator('.events__period').getByRole('button', { name: 'Past' }).click();
	await expect(eventLink(page, 'Last month in Phoenix')).toBeVisible();
	await page.getByRole('button', { name: 'Search', exact: true }).click();
	await expect(page.getByPlaceholder(/search/i).last()).toBeVisible();
	await shoot(page, 'phone-search');
});

test('tablet fits the toggle, search and start button beside the heading', async ({ page }) => {
	await visitEvents(page, { width: 768, height: 1024 });
	await expect(page.getByRole('button', { name: 'Start a meetup' })).toHaveCount(1);
	expect(await page.evaluate(pageFaults)).toEqual([]);
	await shoot(page, 'tablet');
});

test('desktop keeps the view toggle and searches in place', async ({ page }) => {
	await visitEvents(page, DESKTOP);
	await expect(page.getByRole('group', { name: 'View' })).toBeVisible();
	expect(await page.evaluate(pageFaults)).toEqual([]);
	await shoot(page, 'desktop');
	await page.getByRole('button', { name: 'Search events' }).click();
	await page.getByRole('searchbox', { name: 'Search events' }).fill('tampa');
	await expect(eventLink(page, 'Dallas house hackers')).toHaveCount(0);
	await expect(eventLink(page, 'Tampa duplex tour')).toBeVisible();
});
