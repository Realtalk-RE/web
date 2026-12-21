import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'mobile, one feed', width: 390, height: 900, feeds: 1 },
	{ name: 'laptop, two feeds', width: 1100, height: 900, feeds: 2 },
	{ name: 'wide, three feeds', width: 1600, height: 900, feeds: 3 }
];

const tops = (page) =>
	page.locator('.feed__col').evaluateAll((els) => els.map((el) => el.scrollTop));

const storiesLoaded = (page) =>
	expect(page.locator('.feed-mix__item--post').first()).toBeVisible({ timeout: 15000 });

async function wheelOver(page, index) {
	await storiesLoaded(page);
	const box = await page.locator('.feed__col').nth(index).boundingBox();
	await page.mouse.move(box.x + box.width / 2, box.y + 100);
	await expect(async () => {
		await page.mouse.wheel(0, 300);
		await expect.poll(async () => (await tops(page))[index], { timeout: 1000 }).toBeGreaterThan(0);
	}).toPass({ timeout: 15000 });
}

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		test('shows one feed per column', async ({ page }) => {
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
			await expect(page.locator('.feed-mix__item--post').first()).toBeVisible();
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

		test('Fed Watch spans every feed, or sits in the only one', async ({ page }) => {
			await page.goto('/');
			const fed = page.getByRole('region', { name: 'Fed Watch' });
			await expect(fed).toHaveCount(1);
			if (size.feeds === 1) {
				const only = page.getByRole('region', { name: 'Feed 1', exact: true });
				await expect(only.getByRole('region', { name: 'Fed Watch' })).toBeVisible();
				return;
			}
			const banner = await page.locator('.feed__banner').boundingBox();
			const cols = await page
				.locator('.feed__col')
				.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
			expect(banner.x).toBeCloseTo(cols[0].x, 0);
			expect(banner.x + banner.width).toBeCloseTo(cols.at(-1).right, 0);
			for (const col of cols) expect(col.top).toBeCloseTo(banner.y + banner.height, 0);
		});

		test('each feed scrolls on its own', async ({ page }) => {
			await page.goto('/');
			await storiesLoaded(page);
			if (size.feeds === 1) {
				await expect(page.getByRole('button', { name: /^Scroll together/ })).toHaveCount(0);
				return;
			}
			await wheelOver(page, 0);
			await expect.poll(async () => (await tops(page))[0]).toBeGreaterThan(0);
			expect((await tops(page)).slice(1)).toEqual(Array(size.feeds - 1).fill(0));
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		});

		test('picked feeds scroll together and the rest stay put', async ({ page }) => {
			test.skip(size.feeds === 1, 'one feed has nothing to link');
			await page.goto('/');
			await storiesLoaded(page);
			await page.getByRole('button', { name: /^Scroll together/ }).click();
			await page.getByRole('option', { name: 'Left' }).click();
			await page.getByRole('option', { name: 'Right' }).click();
			await page.keyboard.press('Escape');
			await wheelOver(page, 0);
			const last = size.feeds - 1;
			await expect.poll(async () => (await tops(page))[last]).toBeGreaterThan(0);
			await expect
				.poll(async () => {
					const now = await tops(page);
					return Math.abs(now[0] - now[last]);
				})
				.toBeLessThanOrEqual(1);
			if (size.feeds === 3) expect((await tops(page))[1]).toBe(0);
		});

		test('All links every feed and is remembered', async ({ page }) => {
			test.skip(size.feeds === 1, 'one feed has nothing to link');
			await page.goto('/');
			await page.getByRole('button', { name: /^Scroll together/ }).click();
			await page.getByRole('option', { name: 'All' }).click();
			await page.reload();
			await expect(page.getByRole('button', { name: 'Scroll together: All' })).toBeVisible();
			await storiesLoaded(page);
			await wheelOver(page, size.feeds - 1);
			await expect.poll(async () => Math.min(...(await tops(page)))).toBeGreaterThan(0);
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
