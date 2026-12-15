import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'phone', width: 390, height: 844, minChartHeight: 220 },
	{ name: 'desktop', width: 1440, height: 900, minChartHeight: 380 }
];
const CITY_NAMES = { PHX: 'Phoenix', AUS: 'Austin', LAS: 'Las Vegas' };
const POINTS = [1693, 1690, 1695, 1706, 1712, 1716, 1717].map((value, i) => ({
	month: `2026-${String(i + 4).padStart(2, '0')}`,
	value
}));

const topOf = async (locator) => (await locator.boundingBox()).y;
const rentOf = (page) => page.getByRole('region', { name: 'Rent in your city' });

test.beforeEach(async ({ page }) => {
	await page.route(/\/api\/v1\/markets\/[A-Z]+\/rent\?/, (route) => {
		const code = route.request().url().split('/markets/')[1].split('/')[0];
		return route.fulfill({
			json: { market: code, name: CITY_NAMES[code] ?? code, metric: 'Rent', points: POINTS }
		});
	});
});

for (const { name, width, height, minChartHeight } of SIZES) {
	test.describe(`rent in your city on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test('is a large chart above the news and not in Tools', async ({ page }) => {
			await page.goto('/');
			const rent = rentOf(page);
			const chart = rent.getByRole('slider');
			await expect(chart).toBeVisible();
			await expect(rent).toHaveCount(1);
			await expect(page.getByRole('region', { name: 'Your market' })).toHaveCount(0);
			const box = await chart.boundingBox();
			expect(box.height).toBeGreaterThan(minChartHeight);
			expect(box.width).toBeGreaterThan(width * 0.85);
			expect(box.x + box.width).toBeLessThanOrEqual(width);
			const news = page.getByRole('heading', { name: 'News', exact: true }).first();
			expect(await topOf(rent)).toBeLessThan(await topOf(news));
		});

		test('switches city from a chip and from the search', async ({ page }) => {
			await page.goto('/');
			const rent = rentOf(page);
			await expect(rent.getByText('Phoenix rent', { exact: true })).toBeVisible();
			await rent.getByRole('tab', { name: /Las Vegas|LAS/ }).click();
			await expect(rent.getByText('Las Vegas rent', { exact: true })).toBeVisible();
			await rent.getByRole('searchbox').fill('Austin');
			await expect(rent.getByText('Austin rent', { exact: true })).toBeVisible();
		});
	});
}

test('opens on the first saved city', async ({ page }) => {
	await page.addInitScript(() => {
		localStorage.setItem('rt-member-cities', JSON.stringify(['las-vegas-nv', 'phoenix-az']));
	});
	await page.goto('/');
	await expect(rentOf(page).getByText('Las Vegas rent', { exact: true })).toBeVisible();
});

test('scrolling on desktop does not skip past the chart', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto('/');
	const rent = rentOf(page);
	await expect(rent.getByRole('slider')).toBeVisible();
	await rent.hover();
	await page.mouse.wheel(0, 80);
	await page.waitForTimeout(1000);
	const scrolled = await page.evaluate(() => scrollY);
	expect(scrolled).toBeGreaterThan(0);
	expect(scrolled).toBeLessThanOrEqual(80);
});
