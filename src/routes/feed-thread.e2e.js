import { expect, test } from '@playwright/test';

const post = (id, body, extra = {}) => ({
	id,
	handle: `user${id}`,
	avatar_url: '',
	category: 'multifamily',
	city_label: 'Austin',
	sentiment: '',
	body,
	created_at: new Date().toISOString(),
	reactions: {},
	replies: 1,
	reposts: 0,
	shares: 0,
	views: 0,
	...extra
});

const HOUSE = post('h1', 'Just closed on 412 Maple Street', {
	embed: {
		kind: 'property',
		property: {
			image: '',
			image_alt: '',
			near: '6 min to downtown',
			price: 289000,
			specs: '3 bd · 2 ba · 1,450 sqft',
			caption: 'Maple Street duplex',
			date: 'Dec 2026'
		}
	}
});
const POSTS = [
	HOUSE,
	...Array.from({ length: 30 }, (_, i) => i + 1).map((n) =>
		post(`p${n}`, `Post number ${n} about rent`)
	)
];
const REPLY = post('r1', 'A reply in the thread', { parent_id: 'p1' });

test.describe('thread opens inside the column', () => {
	test.use({ viewport: { width: 1600, height: 900 } });

	test.beforeEach(async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => {
			const url = new URL(route.request().url());
			const path = url.pathname.replace('/api/v1', '');
			if (path === '/posts') return route.fulfill({ json: { posts: POSTS } });
			if (path.endsWith('/replies')) return route.fulfill({ json: { replies: [REPLY] } });
			const id = path.split('/')[2];
			return route.fulfill({ json: { post: POSTS.find((p) => p.id === id) ?? REPLY } });
		});
	});

	test('a house post shows its property card in the feed', async ({ page }) => {
		await page.goto('/');
		const chat = page.getByRole('region', { name: 'Market Chat feed' });
		await expect(chat.getByText('Just closed on 412 Maple Street')).toBeVisible();
		await expect(chat.getByText('3 bd · 2 ba · 1,450 sqft')).toBeVisible();
	});

	test('clicking a post keeps the page and shows a back arrow', async ({ page }) => {
		await page.goto('/');
		const chat = page.getByRole('region', { name: 'Market Chat feed' });
		await chat.getByText('Post number 2 about rent').click();

		const thread = page.getByRole('region', { name: 'Thread feed' });
		await expect(page).toHaveURL(/\/$/);
		await expect(thread.getByRole('heading', { name: 'Thread' })).toBeVisible();
		await expect(thread.getByText('A reply in the thread')).toBeVisible();
		await expect(page.getByRole('region', { name: 'News feed' })).toBeVisible();

		await thread.getByRole('button', { name: 'Back' }).click();
		await expect(chat.getByRole('heading', { name: 'Market Chat' })).toBeVisible();
		await expect(chat.getByText('Post number 2 about rent')).toBeVisible();
		await expect(page).toHaveURL(/\/$/);
	});
});

test.describe('column scrolling', () => {
	test.use({ viewport: { width: 1600, height: 900 } });

	test.beforeEach(async ({ page }) => {
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: POSTS } }));
	});

	test('scrolling up inside a feed moves the feed, not the page', async ({ page }) => {
		await page.goto('/');
		const chat = page.getByRole('region', { name: 'Market Chat feed' });
		await chat.getByText('Post number 3 about rent').waitFor();
		const scroller = chat.locator('.rt-feed-column__panel');
		await page.evaluate(() => document.querySelector('.feed__board').scrollTo({ left: 99999 }));
		await page.evaluate(() => scrollTo(0, document.querySelector('.feed__board').offsetTop));
		await page.waitForTimeout(300);
		const pageTop = await page.evaluate(() => scrollY);
		await scroller.evaluate((el) => (el.scrollTop = 800));
		const box = await scroller.boundingBox();
		await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await page.mouse.wheel(0, -300);
		await page.waitForTimeout(700);
		expect(await scroller.evaluate((el) => el.scrollTop)).toBeLessThan(800);
		expect(await page.evaluate(() => scrollY)).toBe(pageTop);
	});

	test('clicking a feed header scrolls that feed to the top', async ({ page }) => {
		await page.goto('/');
		const chat = page.getByRole('region', { name: 'Market Chat feed' });
		await chat.getByText('Post number 3 about rent').waitFor();
		const scroller = chat.locator('.rt-feed-column__panel');
		await scroller.evaluate((el) => (el.scrollTop = 800));
		await chat.getByRole('heading', { name: 'Market Chat' }).click();
		await expect.poll(() => scroller.evaluate((el) => el.scrollTop)).toBe(0);
	});
});

test.describe('feed breakpoints', () => {
	const STEPS = [
		{ width: 390, feeds: 1 },
		{ width: 1023, feeds: 1 },
		{ width: 1024, board: true },
		{ width: 1439, board: true },
		{ width: 1440, board: true }
	];

	for (const step of STEPS) {
		test(`${step.width}px`, async ({ page }) => {
			await page.setViewportSize({ width: step.width, height: 900 });
			await page.goto('/');
			if (step.board) {
				await expect(page.locator('.feed__board')).toHaveCount(1);
				return;
			}
			await expect(page.locator('.feed__columns')).toHaveAttribute(
				'data-feeds',
				String(step.feeds)
			);
		});
	}

	for (const { width, feeds } of [
		{ width: 390, feeds: 1 },
		{ width: 1023, feeds: 1 },
		{ width: 1024, feeds: 2 },
		{ width: 1439, feeds: 2 },
		{ width: 1440, feeds: 3 },
		{ width: 1920, feeds: 3 }
	]) {
		test(`topic page at ${width}px shows ${feeds} feed(s)`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/topics/rates');
			await expect(page.locator('.feed__columns')).toHaveAttribute('data-feeds', String(feeds));
			const columns = await page.locator('.feed__group').count();
			expect(columns).toBe(feeds);
		});
	}
});
