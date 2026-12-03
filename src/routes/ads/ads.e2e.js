import { expect, test } from '@playwright/test';

const post = (n) => ({
	id: `11111111-1111-4111-8111-11111111111${n}`,
	parent_id: '',
	handle: `member_${n}`,
	avatar_url: '',
	category: 'single-family',
	city_label: 'PHX',
	sentiment: 'up',
	body: `Post number ${n}`,
	embed: null,
	created_at: new Date(Date.now() - 3600e3).toISOString(),
	edited: false,
	reactions: { like: 0, bull: 0, bear: 0 },
	replies: 0,
	reposts: 0,
	shares: 0,
	my_reaction: '',
	reposted: false,
	mine: false,
	poll: null
});

const sponsored = {
	ad: {
		id: '33333333-3333-4333-8333-333333333333',
		headline: 'Austin rentals, vetted',
		body: 'Every landlord reviewed by members.',
		cta: 'See homes',
		host: 'example.com',
		click_path: '/api/v1/ads/33333333-3333-4333-8333-333333333333/click'
	}
};

test('a sponsored card shows after the third forum post', async ({ page }) => {
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({ json: { posts: [post(1), post(2), post(3), post(4)] } })
	);
	await page.route('**/api/v1/ads?topic=forums', (route) => route.fulfill({ json: sponsored }));
	await page.goto('/forums');
	const card = page.getByRole('complementary', { name: 'Sponsored' }).first();
	await expect(card).toBeVisible();
	await expect(card.getByText('Sponsored · example.com')).toBeVisible();
	await expect(card.getByText('Austin rentals, vetted')).toBeVisible();
	await expect(card.getByRole('button', { name: 'See homes' })).toBeVisible();
});

test('no sponsored card appears when there is no ad', async ({ page }) => {
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({ json: { posts: [post(1), post(2), post(3), post(4)] } })
	);
	await page.route('**/api/v1/ads?topic=forums', (route) => route.fulfill({ json: { ad: null } }));
	await page.goto('/forums');
	await expect(page.getByText('Post number 4').first()).toBeVisible();
	await expect(page.getByRole('complementary', { name: 'Sponsored' })).toHaveCount(0);
});

test('a failing ad request leaves the feed alone', async ({ page }) => {
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({ json: { posts: [post(1), post(2), post(3), post(4)] } })
	);
	await page.route('**/api/v1/ads?topic=forums', (route) =>
		route.fulfill({ status: 500, json: { error: 'something went wrong' } })
	);
	await page.goto('/forums');
	await expect(page.getByText('Post number 4').first()).toBeVisible();
	await expect(page.getByRole('complementary', { name: 'Sponsored' })).toHaveCount(0);
});

test('signed-out visitors are asked to sign in before advertising', async ({ page }) => {
	await page.goto('/ads');
	await expect(page.getByRole('heading', { name: 'Advertise on RealTalk' })).toBeVisible();
	await expect(page.getByText('Sign in to advertise')).toBeVisible();
	await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
});
