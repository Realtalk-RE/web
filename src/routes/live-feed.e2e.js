import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../tests/support/visitor.js';

const post = (n, more = {}) => ({
	id: `p${n}`,
	handle: `user${n}`,
	avatar_url: '',
	category: 'single-family',
	city_label: 'PHX',
	sentiment: '',
	body: `Member thought number ${n}`,
	created_at: new Date(Date.now() - n * 60000).toISOString(),
	reactions: {},
	replies: 0,
	reposts: 0,
	shares: 0,
	views: 0,
	...more
});

const PROFILE = {
	handle: 'davidg',
	display_name: 'David',
	avatar_url: '',
	bio: '',
	location: 'Phoenix, AZ',
	joined_at: '2026-01-01T00:00:00Z',
	posts: 0
};

const servePosts = (page, posts) =>
	page.route(/\/api\/v1\/posts\?/, (route) => route.fulfill({ json: { posts: posts() } }));

async function pickLiveChat(page) {
	await page.getByRole('button', { name: 'Feed 3: Deals' }).click();
	await page.getByRole('option', { name: 'Live chat' }).click();
}

test('new posts reach an open page, and questions can be shown alone', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await visitAsGuest(page);
	let posts = [post(2), post(3, { body: 'Is this roof worth fixing?' })];
	await servePosts(page, () => posts);
	await open(page, '/');
	await pickLiveChat(page);
	const feed = page.getByRole('region', { name: 'Live feed' });
	await expect(feed.getByText('Member thought number 2')).toBeVisible();
	posts = [post(1), ...posts];
	await expect(feed.getByText('Member thought number 1')).toBeVisible({ timeout: 20000 });
	await expect(page.getByRole('button', { name: /^Show \d+ new post/ })).toHaveCount(0);
	await feed.getByRole('button', { name: 'Questions' }).click();
	await expect(feed.getByText('Is this roof worth fixing?')).toBeVisible();
	await expect(feed.getByText('Member thought number 2')).toHaveCount(0);
});

for (const width of [390, 1440]) {
	test(`a live post opens inside the feed and Back returns at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await visitAsGuest(page);
		await servePosts(page, () => [post(1), post(2)]);
		await page.route(/\/api\/v1\/posts\/p1(\?|$)/, (route) =>
			route.fulfill({ json: { post: post(1), ancestors: [], replies: [] } })
		);
		await open(page, '/');
		if (width < 768) await page.locator('.live-bar').getByRole('button').click();
		else await pickLiveChat(page);
		const feed = page.getByRole('region', { name: 'Live feed' });
		await feed.getByRole('link', { name: /Member thought number 1/ }).click();
		await expect(page).toHaveURL(/\/forums\/p1$/);
		await expect(page.getByRole('heading', { name: 'Post', exact: true })).toBeVisible();
		await page.getByRole('button', { name: 'Back to the feed' }).click();
		await expect(page).toHaveURL(/\/$/);
		await expect(page.getByRole('heading', { name: 'Post', exact: true })).toHaveCount(0);
		await expect(page.getByRole('region', { name: 'Feed 1', exact: true })).toBeVisible();
	});
}

test('a member posts from the live feed on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await visitAsMember(page);
	await servePosts(page, () => [post(2)]);
	await page.route('**/api/v1/me/profile', (route) =>
		route.fulfill({ json: { profile: PROFILE } })
	);
	await page.route(/\/api\/v1\/posts$/, (route) =>
		route.fulfill({
			json: { post: post(0, { ...route.request().postDataJSON(), id: 'new', mine: true }) }
		})
	);
	await open(page, '/');
	await page.getByRole('button', { name: /user2 Member thought/ }).click();
	const feed = page.getByRole('dialog', { name: 'Live feed' });
	await feed.getByLabel('Share a thought or question').fill('Closed my first duplex');
	await feed.getByRole('button', { name: 'Post', exact: true }).click();
	await expect(feed.getByRole('log').getByText('Closed my first duplex')).toBeVisible();
	await expect(feed.getByLabel('Share a thought or question')).toHaveValue('');
});

test('a signed-out visitor is asked to sign in before posting', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await visitAsGuest(page);
	await servePosts(page, () => [post(2)]);
	await open(page, '/');
	await pickLiveChat(page);
	const feed = page.getByRole('region', { name: 'Live feed' });
	await feed.getByLabel('Share a thought or question').fill('Hello');
	await feed.getByRole('button', { name: 'Post', exact: true }).click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
});

test('story circles live on the profile, not the home page', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await visitAsMember(page);
	await servePosts(page, () => [post(1), post(2)]);
	await page.route('**/api/v1/me/profile', (route) =>
		route.fulfill({ json: { profile: PROFILE } })
	);
	await page.route(/\/api\/v1\/profiles\/davidg/, (route) =>
		route.fulfill({ json: { profile: PROFILE, posts: [] } })
	);
	await open(page, '/');
	await expect(page.getByRole('button', { name: 'user1, new story' })).toHaveCount(0);
	await open(page, '/me/profile');
	await page.getByRole('button', { name: 'user1, new story' }).click();
	const story = page.getByRole('dialog', { name: 'Story from user1' });
	await expect(story.getByText('Member thought number 1')).toBeVisible();
	await story.getByRole('button', { name: 'Next story' }).click();
	await expect(page.getByRole('dialog', { name: 'Story from user2' })).toBeVisible();
	await page.goBack();
	await expect(page.getByRole('dialog', { name: /^Story from/ })).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'user1, story seen' })).toBeVisible();
});

test('the map shows posts from the city in view', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await visitAsGuest(page);
	await servePosts(page, () => [post(1), post(2)]);
	await open(page, '/map');
	await page.getByRole('button', { name: '2 posts near Phoenix' }).click();
	const posts = page.getByRole('dialog', { name: 'Posts from Phoenix, AZ' });
	await expect(posts.getByText('Member thought number 1')).toBeVisible();
	await expect(posts.getByRole('link', { name: /Open the Phoenix, AZ market/ })).toBeVisible();
});
