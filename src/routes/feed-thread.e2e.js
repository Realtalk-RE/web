import { expect, test } from '@playwright/test';

const HOT = '11111111-1111-4111-8111-111111111111';
const FRIEND = '22222222-2222-4222-8222-222222222222';
const REPLY = '33333333-3333-4333-8333-333333333333';

const serverPost = (id, handle, body, extra = {}) => ({
	id,
	handle,
	avatar_url: '',
	category: 'general',
	city_label: '',
	sentiment: '',
	body,
	created_at: new Date(Date.now() - 3600000).toISOString(),
	edited: false,
	reactions: {},
	replies: 0,
	reposts: 0,
	shares: 0,
	views: 0,
	mine: false,
	following: false,
	...extra
});

const hot = serverPost(HOT, 'busy_bea', 'Rates dropped this morning', {
	reactions: { like: 40 },
	replies: 1
});
const friend = serverPost(FRIEND, 'friend_fay', 'Closed on five acres', { following: true });
const reply = serverPost(REPLY, 'lender_lou', 'Waiting for March', { parent_id: HOT });

async function mockWall(page, { signedIn = false } = {}) {
	const reads = [];
	await page.addInitScript((member) => {
		const user = member ? { id: 'user_1', hasImage: false, imageUrl: '' } : null;
		const session = member
			? { id: 'sess_1', status: 'active', user, getToken: async () => 'token' }
			: null;
		const resources = { client: { sessions: [session] }, session, user, organization: null };
		window.Clerk = {
			status: 'ready',
			loaded: true,
			...resources,
			load: () => Promise.resolve(),
			on() {},
			off() {},
			__internal_updateProps() {},
			addListener: (listener) => {
				listener(resources);
				return () => {};
			}
		};
	}, signedIn);
	await page.route('**/api/v1/posts**', (route) => {
		const url = new URL(route.request().url());
		if (url.pathname.endsWith('/replies'))
			return route.fulfill({ json: { replies: url.pathname.includes(HOT) ? [reply] : [] } });
		const id = url.pathname.split('/posts/')[1];
		if (id) return route.fulfill({ json: { post: [hot, friend, reply].find((p) => p.id === id) } });
		return route.fulfill({
			json: { posts: url.searchParams.get('following') ? [friend] : [hot] }
		});
	});
	await page.route('**/api/v1/me/notifications**', (route) => {
		if (route.request().method() === 'POST') {
			reads.push(route.request().url());
			return route.fulfill({ status: 204 });
		}
		return route.fulfill({
			json: {
				notifications: [
					{
						id: FRIEND,
						kind: 'followed_post',
						actor_handle: 'friend_fay',
						actor_avatar_url: '',
						text: 'posted: Closed on five acres',
						href: `/forums/${FRIEND}`,
						read: false,
						created_at: friend.created_at
					}
				]
			}
		});
	});
	return reads;
}

const hotPost = (page) =>
	page.getByRole('link', { name: 'Rates dropped this morning', exact: true });

test('a post opens in its own column and the other columns stay', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await mockWall(page);
	await page.goto('/');
	await expect(page.getByText('Trending in')).toBeVisible();
	const column = await page.locator('#feed-0').boundingBox();
	await hotPost(page).click();
	const thread = page.getByRole('region', { name: 'Post feed' });
	await expect(thread.getByText('Waiting for March')).toBeVisible();
	await expect(page).toHaveURL(new RegExp(`/forums/${HOT}$`));
	const box = await thread.boundingBox();
	expect(box.x).toBeCloseTo(column.x, 0);
	expect(Math.abs(box.width - column.width)).toBeLessThanOrEqual(1);
	await expect(page.locator('#feed-1')).toBeVisible();
	await expect(page.locator('#feed-2')).toBeVisible();
	await page.getByRole('button', { name: 'Back to the feed' }).click();
	await expect(thread).toHaveCount(0);
	await expect(page).toHaveURL(/\/$/);
});

test('on a phone the post fills the feed and back returns to the same place', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await mockWall(page);
	await page.goto('/');
	const post = hotPost(page);
	await post.scrollIntoViewIfNeeded();
	const before = await page.evaluate(() => window.scrollY);
	await post.click();
	await expect(page.getByText('Waiting for March')).toBeVisible();
	await expect(page.locator('.feed__columns')).toBeHidden();
	await page.goBack();
	await expect(page.locator('.feed__columns')).toBeVisible();
	await expect
		.poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
		.toBeLessThan(5);
});

test('a reply opens as its own post and back returns to the thread', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await mockWall(page);
	await page.goto('/');
	await hotPost(page).click();
	await page.getByText('Waiting for March').click();
	await expect(page).toHaveURL(new RegExp(`/forums/${REPLY}$`));
	await page.goBack();
	await expect(page).toHaveURL(new RegExp(`/forums/${HOT}$`));
	await expect(page.getByText('Waiting for March', { exact: true })).toBeVisible();
});

test('people you follow show in the feed and light up the bell', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const reads = await mockWall(page, { signedIn: true });
	await page.goto('/');
	await expect(page.getByText('You follow ·')).toBeVisible();
	await expect(page.getByText('Closed on five acres')).toBeVisible();
	await expect(page.getByRole('button', { name: '1 new post from friend_fay' })).toBeVisible();
	await page.getByRole('button', { name: 'Notifications, 1 new' }).click();
	await page
		.getByRole('dialog', { name: 'Notifications' })
		.getByRole('link', { name: 'See all' })
		.click();
	await expect(page).toHaveURL(/\/me\/notifications$/);
	await expect(page.getByText('posted: Closed on five acres')).toBeVisible();
	await expect.poll(() => reads.length).toBeGreaterThan(0);
	await expect(page.getByRole('button', { name: 'Notifications', exact: true })).toBeVisible();
});

test('on a phone the trending post is above the rent tools and shows once', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await mockWall(page);
	await page.goto('/');
	const post = hotPost(page);
	await expect(post).toBeVisible();
	await expect(post).toHaveCount(1);
	const rent = page.getByRole('region', { name: 'Rent in your city' });
	await expect(rent).toBeVisible();
	await expect
		.poll(async () => (await post.boundingBox()).y - (await rent.boundingBox()).y)
		.toBeLessThan(0);
});

for (const width of [390, 1440])
	test(`the new posts pill brings their post to the top at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		const reads = await mockWall(page, { signedIn: true });
		await page.goto('/');
		const pill = page.getByRole('button', { name: '1 new post from friend_fay' });
		await expect(pill).toBeVisible();
		await expect(page.getByText('Trending in')).toBeVisible();
		await page.mouse.wheel(0, 600);
		await expect(pill).toBeInViewport();
		await pill.click();
		await expect(pill).toHaveCount(0);
		const post = page.getByText('Closed on five acres');
		await expect(post).toHaveCount(1);
		await expect(post).toBeInViewport();
		const trending = await page.getByText('Trending in').elementHandle();
		const gap = await post.evaluate(
			(el, other) => other.getBoundingClientRect().top - el.getBoundingClientRect().top,
			trending
		);
		expect(gap).toBeGreaterThan(0);
		expect(reads.length).toBe(1);
	});
