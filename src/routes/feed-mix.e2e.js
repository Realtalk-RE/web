import { expect, test } from '@playwright/test';
import { FIRST_PAGE, PAGE_SIZE } from '../lib/home/feedPaging.js';
import { open, visitAsGuest, visitAsMember } from '../../tests/support/visitor.js';

test.beforeEach(({ page }) => visitAsGuest(page));

const post = (n) => ({
	id: `p${n}`,
	handle: `user${n}`,
	avatar_url: '',
	category: 'multifamily',
	city_label: 'Austin',
	sentiment: '',
	body: `Server post number ${n} about rent`,
	created_at: new Date(Date.now() - n * 60000).toISOString(),
	reactions: {},
	replies: 1,
	reposts: 0,
	shares: 0,
	views: 0
});

const feed = (page, n) =>
	page.getByRole('region', { name: new RegExp(`^Feed ${n}(, continued)?$`) });

test.describe('every feed mixes forums, tool cards and keeps loading', () => {
	test.use({ viewport: { width: 1600, height: 900 } });

	test('each feed fills from sample posts when the server has none', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await open(page, '/');
		for (const n of [1, 2, 3]) {
			await expect(feed(page, n).locator('.rt-post-card').first()).toBeVisible();
		}
	});

	test('no feed says it is empty while its posts carry on under a break', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await open(page, '/');
		for (const n of [1, 2, 3]) {
			await expect(feed(page, n).locator('.feed-mix__item').first()).toBeVisible();
		}
		await expect(page.getByText('Nothing here yet')).toHaveCount(0);
	});

	test('real posts show up in the feeds', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) =>
			route.fulfill({
				json: { posts: Array.from({ length: 6 }, (_, i) => ({ ...post(i + 1), replies: 500 })) }
			})
		);
		await open(page, '/');
		await expect(
			page.locator('.rt-post-card').getByText('Server post number 1 about rent')
		).toBeVisible();
	});

	test('every feed loads more as it scrolls', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await open(page, '/');
		const items = (n) => feed(page, n).locator('.feed-mix__item');
		const before = [];
		for (const n of [1, 2, 3]) {
			await expect(items(n).first()).toBeVisible();
			before.push(await items(n).count());
		}
		for (const n of [1, 2, 3]) {
			await expect
				.poll(async () => {
					await feed(page, n)
						.last()
						.evaluate((el) => {
							const scroller = el.closest('[data-feeds-inside]');
							scroller.scrollTo(0, scroller.scrollHeight);
						});
					return items(n).count();
				})
				.toBeGreaterThan(before[n - 1]);
		}
	});

	test('tool cards sit inside the feeds, not in a column of their own', async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await open(page, '/');
		await expect(page.getByRole('region', { name: 'Tools feed' })).toHaveCount(0);
		const toolCards = page.locator('.feed__col aside[aria-label]').filter({
			has: page.getByRole('link', {
				name: /Run the numbers on a deal|Track your doors|Compare two cities|Would you buy this/
			})
		});
		await expect
			.poll(async () => {
				await feed(page, 1).evaluate((el) => el.scrollTo(0, el.scrollHeight));
				return toolCards.count();
			})
			.toBeGreaterThan(0);
	});
});

test.describe('feed breakpoints', () => {
	for (const { width, feeds } of [
		{ width: 390, feeds: 1 },
		{ width: 1023, feeds: 1 },
		{ width: 1024, feeds: 2 },
		{ width: 1199, feeds: 2 },
		{ width: 1200, feeds: 3 },
		{ width: 1440, feeds: 3 },
		{ width: 1920, feeds: 3 }
	]) {
		test(`home at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await open(page, '/');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__col[id^="feed-"]')).toHaveCount(feeds);
		});

		test(`topic page at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await open(page, '/topics/rates');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			await expect(page.locator('.feed__col')).toHaveCount(feeds);
		});
	}
});

test.describe('adding a post from the feed', () => {
	for (const { width, within, name } of [
		{ width: 390, within: 'body', name: 'Add a post' },
		{
			width: 1440,
			within: '.rt-post-composer--floating',
			name: /^(Something on your mind\?|Post)$/
		}
	]) {
		test(`both ways to add a post open New thread at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
			await open(page, '/');
			const dialog = page.getByRole('dialog', { name: 'New thread' });
			const buttons = page.locator(within).getByRole('button', { name });
			await expect(buttons).toHaveCount(2);

			await expect(async () => {
				await buttons.first().click();
				await expect(dialog).toBeVisible({ timeout: 1000 });
			}).toPass();
			await dialog.getByRole('button', { name: 'Cancel' }).click();
			await expect(dialog).toBeHidden();

			await buttons.last().click();
			await expect(dialog).toBeVisible();
		});
	}
});

test('a busy phone keeps loading the feed when scroll updates arrive together', async ({
	page
}) => {
	await visitAsMember(page);
	await page.addInitScript(() => {
		const Native = window.IntersectionObserver;
		window.IntersectionObserver = class extends Native {
			constructor(callback, options) {
				let held = [];
				super((entries, observer) => {
					held.push(...entries);
					if (!held.at(-1).isIntersecting) return;
					const together = held;
					held = [];
					callback(together, observer);
				}, options);
			}
		};
	});
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/');
	const items = page.locator('.feed-mix__item');
	await expect(items.nth(FIRST_PAGE - 1)).toBeAttached();
	await expect(async () => {
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		expect(await items.count()).toBeGreaterThan(FIRST_PAGE + 2 * PAGE_SIZE);
	}).toPass({ timeout: 15000 });
});
