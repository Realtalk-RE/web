import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

test.beforeEach(({ page }) => visitAsGuest(page));

const SIZES = [
	{ name: 'mobile, one feed', width: 390, height: 900, feeds: 1 },
	{ name: 'laptop, two feeds', width: 1100, height: 900, feeds: 2 },
	{ name: 'wide, three feeds', width: 1600, height: 900, feeds: 3 }
];

const tops = (page) =>
	page
		.locator('.feed__columns > [data-feeds-inside]')
		.evaluateAll((els) => els.map((el) => el.scrollTop));

const column = (page, n) => page.getByRole('region', { name: `Feed ${n}`, exact: true });
const picker = (page, n) =>
	column(page, n).getByRole('button', { name: new RegExp(`^Feed ${n}: `) });
const lock = (page, n) => column(page, n).getByRole('button', { name: /with other locked feeds$/ });

async function pick(page, n, label) {
	await picker(page, n).click();
	await page.getByRole('option', { name: label, exact: true }).click();
}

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

		test('each feed has its own dropdown and there is no shared bar', async ({ page }) => {
			await open(page, '/');
			await storiesLoaded(page);
			const names = ['For you', 'Following', 'Deals'].slice(0, size.feeds);
			for (const [index, name] of names.entries())
				await expect(picker(page, index + 1)).toHaveText(name);
			await expect(page.getByRole('switch', { name: 'Scroll together' })).toHaveCount(0);
			await expect(page.locator('.feed').getByRole('link', { name: 'For you' })).toHaveCount(0);
			await column(page, 1).getByRole('button', { name: 'Filter For you' }).click();
			await expect(page.getByRole('option', { name: 'Market news' })).toBeVisible();
			await page.keyboard.press('Escape');
		});

		test('picking a kind changes that feed and is remembered', async ({ page }) => {
			await open(page, '/');
			await storiesLoaded(page);
			await pick(page, 1, 'Podcasts');
			await expect(picker(page, 1)).toHaveText('Podcasts');
			await expect(column(page, 1).getByRole('button', { name: /^Filter/ })).toHaveCount(0);
			if (size.feeds > 1) await expect(picker(page, 2)).toHaveText('Following');
			await page.reload();
			await expect(picker(page, 1)).toHaveText('Podcasts');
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

		test('Fed Watch sits inside For you and joins no feeds', async ({ page }) => {
			await page.clock.setFixedTime(MEETING_WEEK);
			await open(page, '/');
			await storiesLoaded(page);
			await expect(page.getByRole('region', { name: 'Fed Watch' })).toHaveCount(1);
			await expect(column(page, 1).getByRole('region', { name: 'Fed Watch' })).toBeAttached();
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

		test('every feed scrolls on its own', async ({ page }) => {
			test.skip(size.feeds < 2, 'one feed scrolls with the page');
			await open(page, '/');
			await storiesLoaded(page);
			for (let index = 0; index < size.feeds; index++) {
				const before = await tops(page);
				await wheelOver(page, index);
				const after = await tops(page);
				expect(after.filter((_, n) => n !== index)).toEqual(before.filter((_, n) => n !== index));
			}
		});

		test('locked feeds scroll together and the lock is remembered', async ({ page }) => {
			await open(page, '/');
			await storiesLoaded(page);
			if (size.feeds === 1) {
				await expect(lock(page, 1)).toHaveCount(0);
				return;
			}
			await lock(page, 1).click();
			await expect(page.getByText('Lock another feed to scroll the two together.')).toBeVisible();
			await lock(page, size.feeds).click();
			await wheelOver(page, 0);
			await expect.poll(async () => (await tops(page)).at(-1)).toBe((await tops(page))[0]);
			if (size.feeds === 3) expect((await tops(page))[1]).toBe(0);
			await page.reload();
			await expect(lock(page, 1)).toHaveAttribute('aria-pressed', 'true');
			await expect(lock(page, size.feeds)).toHaveAttribute('aria-pressed', 'true');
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

test('picking a kind another feed shows swaps the two', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/');
	await storiesLoaded(page);
	await pick(page, 1, 'Deals');
	await expect(picker(page, 1)).toHaveText('Deals');
	await expect(picker(page, 3)).toHaveText('For you');
});

test('the end of a feed says you are all caught up', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
	await open(page, '/');
	await storiesLoaded(page);
	const end = column(page, 2).getByRole('region', { name: 'You’re all caught up' });
	await expect
		.poll(async () => {
			await column(page, 2).evaluate((el) => el.scrollTo(0, el.scrollHeight));
			return end.count();
		})
		.toBe(1);
	await column(page, 2).evaluate((el) => el.scrollTo(0, el.scrollHeight));
	await expect(end.getByText('You’re all caught up')).toBeInViewport();
});

test('a filter hides its posts and is remembered', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
	await open(page, '/');
	await storiesLoaded(page);
	const deals = column(page, 3);
	const homes = deals.locator('.rt-property-card');
	await expect(homes.first()).toBeAttached();
	await deals.getByRole('button', { name: 'Filter Deals' }).click();
	await page.getByRole('option', { name: 'Homes', exact: true }).click();
	await expect(homes).toHaveCount(0);
	await page.reload();
	await expect(deals.locator('.rt-post-card').first()).toBeVisible();
	await expect(homes).toHaveCount(0);
});
