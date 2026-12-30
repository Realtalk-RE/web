import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../../tests/support/visitor.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];
const ZILLOW = 'https://www.zillow.com/homes/12-Main-St,-Mesa,-AZ-85201_rb/';
const PHOTO =
	'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="4" height="3"%3E%3Crect width="4" height="3" fill="gray"/%3E%3C/svg%3E';

const home = {
	id: '12-Main-St,-Mesa,-AZ-85201',
	source: 'rentcast',
	market: 'PHX',
	title: '12 Main St',
	address: '12 Main St, Mesa, AZ 85201',
	city: 'Mesa',
	state: 'AZ',
	zip_code: '85201',
	latitude: 33.41,
	longitude: -111.83,
	price: 567000,
	original_price: 0,
	bedrooms: 5,
	bathrooms: 3,
	square_feet: 3100,
	lot_square_feet: 7405,
	property_type: 'Single Family',
	units: 0,
	days_listed: 3,
	rent_estimate: 3400,
	listing_url: ZILLOW,
	listing_site: 'Zillow',
	image_url: PHOTO,
	photo_urls: Array.from({ length: 6 }, (_, i) => `${PHOTO}#${i}`),
	posted_by: { name: 'Dana Reyes', meta: 'Desert Realty' }
};

const answer = (json, status = 200) => ({ status, json });

async function mockListings(page) {
	await page.route('**/api/v1/listings/*', (route) => {
		const found = decodeURIComponent(route.request().url()).endsWith(home.id);
		return route.fulfill(found ? answer({ listing: home }) : answer({ error: 'not found' }, 404));
	});
	await page.route('**/api/v1/listings?*', (route) => {
		const inPhoenix = route.request().url().includes('market=PHX');
		return route.fulfill(
			answer({
				listings: inPhoenix ? [home] : [],
				center: { latitude: home.latitude, longitude: home.longitude }
			})
		);
	});
}

const scrollsSideways = (page) =>
	page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

for (const { name, width, height } of SIZES) {
	test.describe(`a home for sale on ${name}`, () => {
		test.use({ viewport: { width, height } });

		test.beforeEach(async ({ page }) => {
			await visitAsGuest(page);
			await mockListings(page);
		});

		test('its card opens our page, whose listing links open Zillow', async ({ page }) => {
			await open(page, '/properties/single-family');
			await expect(page.getByText('Just listed').first()).toBeVisible();
			await expect(page.getByText('5 bd · 3 ba · 3,100 sq ft').first()).toBeVisible();
			await expect(page.getByText('Mesa · Rents for $3,400').first()).toBeVisible();
			await page
				.getByRole('link', { name: /^\$567,000/ })
				.first()
				.click();

			await expect(page).toHaveURL(/\/homes\//);
			await expect(page.getByRole('heading', { level: 1 })).toHaveText('12 Main St · Mesa, AZ');
			for (const fact of ['House', '0.17 acre lot', '$183 a sq ft', 'Rents for $3,400']) {
				await expect(page.getByText(fact, { exact: true })).toBeVisible();
			}
			for (const label of ['Book a showing', 'Ask an agent', 'Is this yours? Claim it']) {
				const link = page.getByRole('link', { name: label });
				await expect(link).toHaveAttribute('href', ZILLOW);
				await expect(link).toHaveAttribute('target', '_blank');
			}
			await expect(page.getByRole('link', { name: 'Run the numbers' })).toHaveAttribute(
				'href',
				'/analyze/cash-flow?price=567000&rent=3400'
			);
			expect(await scrollsSideways(page)).toBe(false);

			await page.getByRole('button', { name: 'See all 6 photos' }).click();
			await expect(page.getByRole('img', { name: 'Photo 6 of 12 Main St' })).toBeAttached();
		});

		test('the map shows the same card and opens the same page', async ({ page }) => {
			await open(page, '/map');
			const card = page.getByRole('link', { name: /^\$567,000/ });
			await expect(card).toBeVisible();
			expect(await scrollsSideways(page)).toBe(false);
			await card.click();
			await expect(page).toHaveURL(/\/homes\//);
		});

		test('going back returns to the same spot on the map', async ({ page }) => {
			await open(page, '/map');
			const pin = page.getByRole('button', { name: 'View home, $567k' }).first();
			await expect(pin).toBeVisible();
			const start = await pin.boundingBox();
			const map = await page.locator('.rt-immersive-map__surface').first().boundingBox();
			await page.mouse.move(map.x + map.width * 0.6, map.y + 180);
			await page.mouse.down();
			await page.mouse.move(map.x + map.width * 0.6 - 60, map.y + 150, { steps: 8 });
			await page.mouse.up();
			await expect.poll(async () => (await pin.boundingBox()).x).toBeLessThan(start.x - 30);
			await page.waitForTimeout(1200);
			const moved = await pin.boundingBox();

			await page.getByRole('link', { name: /^\$567,000/ }).click();
			await expect(page).toHaveURL(/\/homes\//);
			await page.goBack();
			await expect
				.poll(async () => Math.abs((await pin.boundingBox())?.x - moved.x))
				.toBeLessThan(3);
		});

		test('a home that is gone says so', async ({ page }) => {
			await open(page, '/homes/gone');
			await expect(page.getByText('We can’t find that home')).toBeVisible();
			await expect(page.getByRole('link', { name: 'See homes on the map' })).toBeVisible();
		});
	});
}

test('posting a home needs its Zillow link', async ({ page }) => {
	await visitAsMember(page);
	await mockListings(page);
	const found = { ...home, listing_url: '', listing_site: '', image_url: '' };
	await page.route('**/api/v1/listings/lookup?*', (route) =>
		route.fulfill(answer({ property: found }))
	);
	let posted;
	await page.route('**/api/v1/listings', (route) => {
		posted = route.request().postDataJSON();
		return route.fulfill(answer({ listing: home }, 201));
	});

	await open(page, '/map');
	await page.getByRole('button', { name: 'List a home' }).click();
	await page.getByLabel('Address').fill(home.address);
	await page.getByRole('button', { name: 'Look up' }).click();
	const add = page.getByRole('button', { name: 'Add property' });
	const link = page.getByRole('textbox', { name: 'Zillow link' });
	await expect(link).toHaveValue('');
	await expect(add).toBeDisabled();
	await link.fill('https://www.redfin.com/AZ/Mesa/12-Main-St-85201/home/1');
	await expect(page.getByText('Use the link to the home’s page on zillow.com.')).toBeVisible();
	await expect(add).toBeDisabled();
	await link.fill('https://www.zillow.com/homedetails/12-Main-St-Mesa-AZ-85201/1_zpid/');
	await add.click();
	await expect
		.poll(() => posted?.listing_url)
		.toBe('https://www.zillow.com/homedetails/12-Main-St-Mesa-AZ-85201/1_zpid/');
});
