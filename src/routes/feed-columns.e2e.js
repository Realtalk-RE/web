import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

test.beforeEach(({ page }) => visitAsGuest(page));

const SIZES = [
	{ name: 'mobile, one feed', width: 390, height: 900, feeds: 1 },
	{ name: 'laptop, two feeds', width: 1100, height: 900, feeds: 2 },
	{ name: 'wide, three feeds', width: 1600, height: 900, feeds: 3 }
];

const tops = (page) =>
	page.locator('.feed__columns > [data-feeds-inside]').evaluateAll((els) => {
		const out = [];
		for (const el of els)
			for (const index of el.dataset.feedsInside.split(' ')) out[Number(index)] = el.scrollTop;
		return out;
	});

const MEETING_WEEK = new Date('2027-01-25T17:00:00Z');

const firstCols = '.feed__col[id^="feed-"]';

const storiesLoaded = (page) =>
	expect(page.locator('.feed-mix__item--post').first()).toBeVisible({ timeout: 15000 });

async function wheelOver(page, index) {
	await storiesLoaded(page);
	const box = await page.locator(`#feed-${index}`).boundingBox();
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
			await open(page, '/');
			for (let n = 1; n <= size.feeds; n++) {
				await expect(page.getByRole('region', { name: `Feed ${n}`, exact: true })).toBeAttached();
			}
			await expect(page.getByRole('region', { name: /^Feed \d+$/ })).toHaveCount(size.feeds);
		});

		test('lays the three feeds out in the right number of columns', async ({ page }) => {
			await open(page, '/');
			const first = page.locator('.feed__columns').first();
			await expect(first).toHaveAttribute('data-feeds', String(size.feeds));
			await expect(first.locator(firstCols)).toHaveCount(size.feeds);
		});

		test('the feed bar links every topic feed and one Customize menu holds the toggles', async ({
			page
		}) => {
			await open(page, '/');
			await storiesLoaded(page);
			await expect(page.getByRole('link', { name: 'For you' })).toHaveAttribute(
				'aria-current',
				'page'
			);
			await expect(page.getByRole('link', { name: 'Market', exact: true })).toHaveAttribute(
				'href',
				'/topics/market'
			);
			const phone = size.width < 768;
			const opener = phone ? 'All of Feed' : /^Customize your feed/;
			const role = phone ? 'button' : 'option';
			const list = phone ? page.getByRole('dialog', { name: 'Feed', exact: true }) : page;
			await page.getByRole('button', { name: opener }).click();
			await expect(list.getByRole(role, { name: 'Market news' })).toBeVisible();
			await expect(list.getByRole(role, { name: 'Forums', exact: true })).toBeVisible();
			await page.keyboard.press('Escape');
		});

		test('the feeds touch, with no gap between them', async ({ page }) => {
			await open(page, '/');
			const boxes = await page
				.locator('.feed__columns')
				.first()
				.locator(firstCols)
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
			await open(page, '/');
			const span = page.locator('.feed__span').first();
			if (!(await span.isVisible())) test.skip(true, 'rates are not published');
			const spanBox = await span.boundingBox();
			const feedsBox = await page.locator('.feed__columns').first().boundingBox();
			expect(spanBox.x).toBeCloseTo(feedsBox.x, 0);
			expect(spanBox.width).toBeCloseTo(feedsBox.width, 0);
		});

		test('Fed Watch breaks the first two feeds lower down, or sits in the only one', async ({
			page
		}) => {
			await page.clock.setFixedTime(MEETING_WEEK);
			await open(page, '/');
			await storiesLoaded(page);
			const fed = page.getByRole('region', { name: 'Fed Watch' });
			await expect(fed).toHaveCount(1);
			if (size.feeds === 1) {
				const only = page.getByRole('region', { name: 'Feed 1', exact: true });
				await expect(only.getByRole('region', { name: 'Fed Watch' })).toBeAttached();
				return;
			}
			const banner = await page.locator('.feed__banner--fed').boundingBox();
			const first = await page.locator('#feed-0').boundingBox();
			const second = await page.locator('#feed-1').boundingBox();
			expect(banner.x).toBeCloseTo(first.x, 0);
			expect(banner.x + banner.width).toBeCloseTo(second.x + second.width, 0);
			expect(banner.y).toBeGreaterThan(first.y + first.height - 1);
			if (size.feeds === 3) {
				const third = await page.locator('#feed-2').boundingBox();
				expect(banner.x + banner.width).toBeLessThanOrEqual(third.x + 1);
			}
		});

		test('Fed Watch is in the feed all year with the rate, and not in the ticker', async ({
			page
		}) => {
			await page.clock.setFixedTime(new Date('2026-12-28T17:00:00Z'));
			await page.route('**/fed-rate', (route) => route.fulfill({ json: { range: '4.00%–4.25%' } }));
			await open(page, '/');
			await storiesLoaded(page);
			const fed = page.getByRole('region', { name: 'Fed Watch' });
			await expect(fed).toHaveCount(1);
			await expect(fed).toContainText('4.00%–4.25%');
			await expect(
				page.getByRole('region', { name: 'RealTalk ticker' }).getByText('Fed Watch')
			).toHaveCount(0);
		});

		test('feeds scroll on their own, with the two under Fed Watch as a pair', async ({ page }) => {
			await page.clock.setFixedTime(MEETING_WEEK);
			await open(page, '/');
			await storiesLoaded(page);
			const toggle = page.getByRole('switch', { name: 'Scroll together' });
			if (size.feeds < 3) await expect(toggle).toHaveCount(0);
			if (size.feeds === 1) return;
			if (size.feeds === 3) {
				await wheelOver(page, 2);
				expect((await tops(page)).slice(0, 2)).toEqual([0, 0]);
			}
			await wheelOver(page, 0);
			await expect.poll(async () => (await tops(page))[1]).toBeGreaterThan(0);
			const now = await tops(page);
			expect(now[0]).toBe(now[1]);
			expect(await page.evaluate(() => window.scrollY)).toBe(0);
		});

		test('the Scroll together switch links all three and is remembered', async ({ page }) => {
			test.skip(size.feeds < 3, 'two or fewer feeds always scroll together');
			await open(page, '/');
			await storiesLoaded(page);
			const toggle = page.getByRole('switch', { name: 'Scroll together' });
			await toggle.click();
			await expect(toggle).toHaveAttribute('aria-checked', 'true');
			await wheelOver(page, 2);
			await expect.poll(async () => Math.min(...(await tops(page)))).toBeGreaterThan(0);
			await page.reload();
			await expect(page.getByRole('switch', { name: 'Scroll together' })).toHaveAttribute(
				'aria-checked',
				'true'
			);
		});

		test('has no sideways page scroll', async ({ page }) => {
			await open(page, '/');
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});
	});
}
