import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844, minChartHeight: 220 },
	{ name: 'desktop', width: 1440, height: 900, minChartHeight: 220 }
];
const CITY_NAMES = { PHX: 'Phoenix', AUS: 'Austin', LAS: 'Las Vegas' };
const POINTS = [1693, 1690, 1695, 1706, 1712, 1716, 1717].map((value, i) => ({
	month: `2026-${String(i + 4).padStart(2, '0')}`,
	value
}));

const topOf = async (locator) => (await locator.boundingBox()).y;
const rentOf = (page) => page.getByRole('region', { name: 'Rent in your city' });

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.route(/\/api\/v1\/rents\?/, (route) => {
		const place = new URL(route.request().url()).searchParams.get('place');
		return route.fulfill({
			json: { market: place, name: place.split(',')[0], metric: 'Rent', points: POINTS }
		});
	});
	await page.route(/\/api\/v1\/markets\/[A-Z]+\/rent\?/, (route) => {
		const code = route.request().url().split('/markets/')[1].split('/')[0];
		return route.fulfill({
			json: { market: code, name: CITY_NAMES[code] ?? code, metric: 'Rent', points: POINTS }
		});
	});
});

test.use({ timezoneId: 'America/Phoenix' });

for (const { name, width, height, minChartHeight } of SIZES) {
	test.describe(`rent in your city on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test('is a large chart above Your market and the posts, filling its feed', async ({ page }) => {
			await open(page, '/');
			const rent = rentOf(page);
			const chart = rent.getByRole('slider');
			await expect(chart).toBeVisible();
			await expect(rent).toHaveCount(1);
			const yours = page.getByRole('region', { name: 'Your market' });
			await expect(yours).toHaveCount(1);
			expect(await topOf(rent)).toBeLessThan(await topOf(yours));
			const box = await chart.boundingBox();
			expect(box.height).toBeGreaterThan(minChartHeight);
			const feed = page.locator('.feed__col').filter({ has: chart });
			await expect(feed).toHaveCount(1);
			const column = await feed.boundingBox();
			expect(box.width).toBeGreaterThan(column.width * 0.85);
			expect(box.x).toBeGreaterThanOrEqual(column.x);
			expect(box.x + box.width).toBeLessThanOrEqual(column.x + column.width);
			const feedName = (await feed.getAttribute('aria-label')).replace(', continued', '');
			const firstPost = page
				.getByRole('region', { name: new RegExp(`^${feedName}(, continued)?$`) })
				.locator('.feed-mix__item')
				.first();
			await expect(firstPost).toBeVisible();
			expect(await topOf(yours)).toBeLessThan(await topOf(firstPost));
		});

		test('switches city from a chip and from the search', async ({ page }) => {
			await open(page, '/');
			const rent = rentOf(page);
			await expect(rent.getByText('Phoenix rent', { exact: true })).toBeVisible();
			await rent.getByRole('tab', { name: /Las Vegas|LAS/ }).click();
			await expect(rent.getByText('Las Vegas rent', { exact: true })).toBeVisible();
			await rent.getByRole('searchbox').fill('Austin');
			await expect(rent.getByText('Austin rent', { exact: true })).toBeVisible();
		});
	});
}

test.describe('a visitor in Chicago time', () => {
	test.use({ timezoneId: 'America/Chicago' });

	test('starts with the main city in their area', async ({ page }) => {
		await page.route('**/api/v1/research/near-me', (route) =>
			route.fulfill({ json: { via: null, place: null, market: null } })
		);
		await open(page, '/');
		await expect(rentOf(page).getByText('Chicago is our best guess for your area.')).toBeVisible();
		await expect(rentOf(page).getByText('Chicago rent', { exact: true })).toBeVisible();
	});

	test('uses the city from their internet address first', async ({ page }) => {
		await page.route('**/api/v1/research/near-me', (route) =>
			route.fulfill({
				json: { via: 'ip', place: { city: 'Waukesha', region: 'WI', lat: 43, lon: -88.2 } }
			})
		);
		await open(page, '/');
		await expect(rentOf(page).getByText('Milwaukee looks closest to you.')).toBeVisible();
		await expect(rentOf(page).getByText('Milwaukee rent', { exact: true })).toBeVisible();
		await expect(rentOf(page).getByRole('link', { name: 'maxmind.com' })).toBeVisible();
	});

	test('moves to the exact spot when they share it', async ({ page, context }) => {
		await open(page, '/');
		const locate = rentOf(page).getByRole('button', { name: 'Use my location' });
		await expect(locate).toBeVisible();
		await context.grantPermissions(['geolocation']);
		await context.setGeolocation({ latitude: 36.17, longitude: -115.14 });
		await locate.click();
		await expect(rentOf(page).getByText('Las Vegas is the closest city to you.')).toBeVisible();
		await expect(locate).toHaveCount(0);
	});
});

test('looking up a city tags it, and the x removes the others', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/');
	const rent = rentOf(page);
	await expect(rent.getByText('Phoenix rent', { exact: true })).toBeVisible();
	await expect(rent.getByRole('tab')).toHaveCount(5);
	await expect(rent.getByRole('button', { name: 'Remove Phoenix' })).toHaveCount(0);

	const search = rent.getByRole('searchbox');
	await search.fill('Milwaukee');
	const milwaukee = rent.getByRole('tab', { name: 'Milwaukee' });
	await expect(milwaukee).toHaveAttribute('aria-selected', 'true');
	await search.press('Enter');
	await expect(search).toHaveValue('');
	await expect(milwaukee).toBeInViewport({ ratio: 1 });
	await expect(rent.getByRole('tab')).toHaveCount(6);

	await rent.getByRole('button', { name: 'Remove Austin' }).click();
	await rent.getByRole('button', { name: 'Remove Phoenix' }).click();
	await expect(rent.getByRole('tab')).toHaveCount(4);
	await expect(rent.getByText('Milwaukee rent', { exact: true })).toBeVisible();

	await page.reload();
	await expect(rent.getByText('Phoenix rent', { exact: true })).toBeVisible();
	await expect(milwaukee).toBeVisible();
	await expect(rent.getByRole('tab', { name: 'AUS' })).toHaveCount(0);
});

test('opens on the first saved city', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('rt-member-cities', JSON.stringify(['las-vegas-nv', 'phoenix-az']));
	});
	await open(page, '/');
	await expect(rentOf(page).getByText('Las Vegas rent', { exact: true })).toBeVisible();
});

test('scrolling on desktop does not skip past the chart', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/');
	const rent = rentOf(page);
	await expect(rent.getByRole('slider')).toBeVisible();
	const chartTop = () => topOf(rent);
	await rent.hover();
	const before = await chartTop();
	await page.mouse.wheel(0, 80);
	await page.waitForTimeout(1000);
	const scrolled = before - (await chartTop());
	expect(scrolled).toBeGreaterThan(0);
	expect(scrolled).toBeLessThanOrEqual(80);
});
