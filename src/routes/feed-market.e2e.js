import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];

const topOf = async (locator) => (await locator.boundingBox()).y;

for (const { name, width, height } of SIZES) {
	test.describe(`your market on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test('sits above Start here and the news', async ({ page }) => {
			await page.addInitScript(() => {
				localStorage.setItem('rt-member-cities', JSON.stringify(['phoenix-az', 'milwaukee-wi']));
			});
			await page.goto('/');
			const market = page.getByRole('region', { name: 'Your market' });
			const jump = page.getByRole('heading', { name: /^(Start here|Jump back in)$/ });
			const news = page.getByRole('heading', { name: 'News', exact: true }).first();
			const figures = market.getByRole('tablist', { name: 'What to chart' });
			await expect(figures.getByRole('tab')).toHaveCount(4);
			await expect(market.getByRole('slider')).toBeVisible();
			await expect(jump).toBeVisible();
			const marketTop = await topOf(market);
			const jumpTop = await topOf(jump);
			expect(marketTop).toBeLessThan(jumpTop);
			expect(jumpTop).toBeLessThan(await topOf(news));
		});

		test('charts the tab and the city that are picked', async ({ page }) => {
			await page.addInitScript(() => {
				localStorage.setItem('rt-member-cities', JSON.stringify(['phoenix-az', 'milwaukee-wi']));
			});
			await page.goto('/');
			const market = page.getByRole('region', { name: 'Your market' });
			await market.getByRole('tab', { name: /Rents/ }).click();
			await expect(market.getByRole('slider', { name: 'Rents by month' })).toBeVisible();
			await market.getByRole('tab', { name: 'Milwaukee' }).click();
			await expect(market.getByRole('heading', { name: 'Your market · Milwaukee' })).toBeVisible();
			const box = await market.boundingBox();
			expect(box.x + box.width).toBeLessThanOrEqual(width);
		});

		test('asks for a city when it cannot tell where you are', async ({ page }) => {
			await page.goto('/');
			const market = page.getByRole('region', { name: 'Your market' });
			await expect(market.getByRole('link', { name: 'Pick your cities' })).toBeVisible();
			await expect(market.getByRole('button', { name: 'Use my location' })).toBeVisible();
		});
	});
}

test.describe('with location allowed', () => {
	test.use({
		geolocation: { latitude: 33.4484, longitude: -112.074 },
		permissions: ['geolocation']
	});

	test('shows the nearest market by itself and sends a rounded position', async ({ page }) => {
		const lookup = page.waitForRequest((r) => r.url().includes('/near-me?'));
		await page.goto('/');
		const market = page.getByRole('region', { name: 'Your market' });
		expect(new URL((await lookup).url()).search).toBe('?lat=33.4&lon=-112.1');
		await expect(market.getByRole('heading', { name: 'Your market · Phoenix' })).toBeVisible();
		await expect(market.getByRole('link', { name: 'maxmind.com' })).toHaveCount(0);
	});
});

test('use my location saves the nearest market', async ({ page, context }) => {
	await page.goto('/');
	const market = page.getByRole('region', { name: 'Your market' });
	const useMyLocation = market.getByRole('button', { name: 'Use my location' });
	await expect(useMyLocation).toBeVisible();
	await context.grantPermissions(['geolocation']);
	await context.setGeolocation({ latitude: 33.4484, longitude: -112.074 });
	await useMyLocation.click();
	await expect(market.getByRole('heading', { name: 'Your market · Phoenix' })).toBeVisible();
	await expect(market.getByRole('link', { name: 'Change cities' })).toBeVisible();
});

test('scrolling on desktop does not skip past the chart', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.addInitScript(() => {
		localStorage.setItem('rt-member-cities', JSON.stringify(['phoenix-az']));
	});
	await page.goto('/');
	const market = page.getByRole('region', { name: 'Your market' });
	await expect(market.getByRole('slider')).toBeVisible();
	await market.hover();
	await page.mouse.wheel(0, 80);
	await page.waitForTimeout(1000);
	const scrolled = await page.evaluate(() => scrollY);
	expect(scrolled).toBeGreaterThan(0);
	expect(scrolled).toBeLessThanOrEqual(80);
});
