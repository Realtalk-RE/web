import { expect, test } from '@playwright/test';
import { visitAsGuest } from '../../../tests/support/visitor.js';

const hourAgo = () => new Date(Date.now() - 3600e3).toISOString();
const inADay = () => new Date(Date.now() + 20 * 3600e3).toISOString();

function feed() {
	return {
		posts: [
			{
				id: '11111111-1111-4111-8111-111111111111',
				parent_id: '',
				handle: 'dana_flips',
				avatar_url: '',
				category: 'single-family',
				city_label: 'PHX',
				sentiment: 'up',
				body: 'Would you take this deal?',
				embed: {
					kind: 'calculation',
					calculation: { price: '412500', down: '25', rate: '6.75', rent: '2450', tax: '', ins: '' }
				},
				created_at: hourAgo(),
				edited: true,
				reactions: { like: 4, bull: 1, bear: 0 },
				replies: 2,
				reposts: 1,
				shares: 0,
				my_reaction: '',
				reposted: false,
				mine: false,
				poll: {
					id: '22222222-2222-4222-8222-222222222222',
					ends_at: inADay(),
					closed: false,
					my_vote: '',
					options: [
						{ id: 'o1', label: 'Yes', votes: 3 },
						{ id: 'o2', label: 'No', votes: 5 }
					]
				}
			}
		]
	};
}

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.route('**/api/v1/posts?*', (route) => route.fulfill({ json: feed() }));
});

test('renders a live post with its poll and calculation', async ({ page }) => {
	await page.goto('/forums');
	const post = page
		.getByRole('region', { name: 'Latest in every forum feed' })
		.locator('article')
		.filter({ hasText: 'Would you take this deal?' });
	await expect(post).toBeVisible();
	await expect(post.getByText('1h · Edited')).toBeVisible();
	await expect(post.getByRole('button', { name: 'Yes' })).toBeVisible();
	await expect(post.getByText('8 votes · Ends in 20h')).toBeVisible();
	const receipt = post.getByRole('article', { name: 'Cash flow receipt' });
	await expect(receipt).toBeVisible();
	await expect(receipt.getByText('−$641', { exact: true }).first()).toBeVisible();
	await expect(post.getByRole('button', { name: 'Like' })).toHaveText('4');
	await expect(post.getByRole('button', { name: 'More' })).toHaveCount(0);
});

test('signed-out interactions send the visitor to sign in', async ({ page }) => {
	await page.goto('/forums');
	await page.getByRole('button', { name: 'Like' }).first().click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
});

test('a failing feed offers a retry', async ({ page }) => {
	await page.unroute('**/api/v1/posts?*');
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({ status: 500, json: { error: 'something went wrong' } })
	);
	await page.goto('/forums');
	await expect(page.getByRole('button', { name: 'Try again' }).first()).toBeVisible();
});

test('the directory lists every forum under its heading, with post counts', async ({ page }) => {
	await page.goto('/forums');
	const strategies = page.getByRole('region', { name: 'Strategies' });
	await expect(strategies.getByRole('link', { name: /House hacking/ })).toBeVisible();
	const deals = page.getByRole('region', { name: 'Deals' });
	await expect(deals.getByRole('link', { name: /Review my deal.*1 post/ })).toBeVisible();
});

test('a forum page shows only its own posts', async ({ page }) => {
	await page.goto('/forums?forum=house-hacking');
	await expect(page.getByRole('heading', { name: 'House hacking', level: 1 })).toBeVisible();
	await expect(
		page.getByText('Nobody has posted in House hacking yet.', { exact: false })
	).toBeVisible();
	await page.getByRole('link', { name: 'All forums' }).click();
	await expect(page).toHaveURL(/\/forums$/);
});

test('phones get one column with no sideways scroll', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/forums');
	await expect(
		page.locator('article').filter({ hasText: 'Would you take this deal?' })
	).toHaveCount(1);
	const width = await page.evaluate(() => document.documentElement.scrollWidth);
	expect(width).toBeLessThanOrEqual(390);
});

function verdictPost(id, myVote, votes) {
	const post = feed().posts[0];
	return {
		...post,
		id,
		body: `Review my deal ${id}`,
		poll: {
			...post.poll,
			id: `${id}-poll`,
			my_vote: myVote,
			options: [
				{ id: `${id}-buy`, label: 'Buy', votes: votes[0] },
				{ id: `${id}-pass`, label: 'Pass', votes: votes[1] },
				{ id: `${id}-counter`, label: 'Counter', votes: votes[2] }
			]
		}
	};
}

test('a deal post asks "Would you buy it?" under its receipt', async ({ page }) => {
	await page.unroute('**/api/v1/posts?*');
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({
			json: {
				posts: [
					verdictPost('33333333-3333-4333-8333-333333333333', '', [0, 0, 0]),
					verdictPost(
						'44444444-4444-4444-8444-444444444444',
						'44444444-4444-4444-8444-444444444444-counter',
						[14, 9, 23]
					)
				]
			}
		})
	);
	await page.goto('/forums');
	const feedRegion = page.getByRole('region', { name: 'Latest in every forum feed' });

	const fresh = feedRegion.locator('article').filter({ hasText: 'Review my deal 3333' });
	const verdict = fresh.getByRole('region', { name: 'Would you buy it?' });
	await expect(verdict.getByRole('heading', { name: 'Would you buy it?' })).toBeVisible();
	for (const answer of ['Buy', 'Pass', 'Counter'])
		await expect(verdict.getByRole('button', { name: answer })).toBeVisible();
	const receiptBox = await fresh.getByRole('article', { name: 'Cash flow receipt' }).boundingBox();
	const verdictBox = await verdict.boundingBox();
	expect(verdictBox.y).toBeGreaterThan(receiptBox.y);

	const voted = feedRegion.locator('article').filter({ hasText: 'Review my deal 4444' });
	await expect(voted.getByText('50%')).toBeVisible();
	await expect(voted.getByText('46 votes · Ends in 20h')).toBeVisible();
	await expect(voted.getByRole('button', { name: 'Say what you’d pay' })).toBeVisible();
});

test('signed-out verdict votes send the visitor to sign in', async ({ page }) => {
	await page.unroute('**/api/v1/posts?*');
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({
			json: { posts: [verdictPost('55555555-5555-4555-8555-555555555555', '', [1, 2, 3])] }
		})
	);
	await page.goto('/forums');
	await page
		.getByRole('region', { name: 'Latest in every forum feed' })
		.getByRole('button', { name: 'Counter' })
		.click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
});
