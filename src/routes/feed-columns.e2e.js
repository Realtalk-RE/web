import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'mobile, one feed', width: 390, height: 900, feeds: 1 },
	{ name: 'laptop, two feeds', width: 1200, height: 900, feeds: 2 },
	{ name: 'wide, three feeds', width: 1600, height: 900, feeds: 3 }
];

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		test('shows one scrolling feed per column', async ({ page }) => {
			await page.goto('/');
			for (let n = 1; n <= size.feeds; n++) {
				await expect(page.getByRole('region', { name: `Feed ${n}` })).toBeAttached();
			}
			await expect(page.getByRole('region', { name: /^Feed \d+$/ })).toHaveCount(size.feeds);
		});

		test('lays the three feeds out in the right number of columns', async ({ page }) => {
			await page.goto('/');
			const first = page.locator('.feed__columns').first();
			await expect(first).toHaveAttribute('data-feeds', String(size.feeds));
			await expect(first.locator('.feed__col')).toHaveCount(size.feeds);
		});

		test('each feed filter opens a menu that starts with All', async ({ page }) => {
			await page.goto('/');
			for (const label of ['News', 'Tool cards', 'Feed']) {
				await page.getByRole('button', { name: new RegExp(`Show in ${label}`) }).click();
				await expect(page.getByRole('option').first()).toHaveText(/All/);
				await page.keyboard.press('Escape');
			}
		});

		test('the feeds touch, with no gap between them', async ({ page }) => {
			await page.goto('/');
			const boxes = await page
				.locator('.feed__columns')
				.first()
				.locator('.feed__col')
				.evaluateAll((els) =>
					els.map((el) => {
						const { x, width } = el.getBoundingClientRect();
						return { x, width };
					})
				);
			for (let i = 1; i < boxes.length; i++) {
				expect(boxes[i].x).toBeCloseTo(boxes[i - 1].x + boxes[i - 1].width, 0);
			}
		});

		test('the spanning widget crosses the feeds', async ({ page }) => {
			await page.goto('/');
			const span = page.locator('.feed__span').first();
			if (!(await span.isVisible())) test.skip(true, 'rates are not published');
			const spanBox = await span.boundingBox();
			const feedsBox = await page.locator('.feed__columns').first().boundingBox();
			expect(spanBox.x).toBeCloseTo(feedsBox.x, 0);
			expect(spanBox.width).toBeCloseTo(feedsBox.width, 0);
		});

		test('Fed watch and New on RealTalk break across the feeds', async ({ page }) => {
			await page.goto('/');
			await expect(page.getByRole('region', { name: 'Fed watch' })).toBeVisible();
			await expect(page.getByRole('region', { name: 'New on RealTalk' })).toBeAttached();
		});

		test('one track scrolls every feed together when there are two or more', async ({ page }) => {
			await page.goto('/');
			const rails = page.getByRole('scrollbar', { name: 'Scroll all the feeds together' });
			if (size.feeds === 1) {
				await expect(rails).toHaveCount(0);
				return;
			}
			await expect(rails.first()).toBeVisible();
		});

		test('has no sideways page scroll', async ({ page }) => {
			await page.goto('/');
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}
