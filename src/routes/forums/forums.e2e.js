import { expect, test } from '@playwright/test';

// The forum API is mocked at the network layer: these tests cover the screen's wiring
// (feed rendering, polls, calculations, signed-out behaviour), not the Go server, whose own
// tests cover persistence and ownership.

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
	await page.route('**/api/v1/posts?*', (route) => route.fulfill({ json: feed() }));
});

test('renders a live post with its poll and calculation', async ({ page }) => {
	await page.goto('/forums');
	const post = page
		.getByRole('region', { name: 'All forums feed' })
		.locator('article')
		.filter({ hasText: 'Would you take this deal?' });
	await expect(post).toBeVisible();
	await expect(post.getByText('1h · Edited')).toBeVisible();
	await expect(post.getByRole('button', { name: 'Yes' })).toBeVisible();
	await expect(post.getByText('8 votes · Ends in 20h')).toBeVisible();
	const receipt = post.getByRole('article', { name: 'Cash flow receipt' });
	await expect(receipt).toBeVisible();
	await expect(receipt.getByText('−$194', { exact: true })).toBeVisible();
	await expect(post.getByRole('button', { name: 'Like' })).toHaveText('4');
	await expect(post.getByRole('button', { name: 'More' })).toHaveCount(0);
});

test('signed-out interactions send the visitor to sign in', async ({ page }) => {
	await page.goto('/forums');
	await page.getByRole('button', { name: 'Like' }).first().click();
	await expect(page).toHaveURL(/\/auth/);
});

test('a failing feed offers a retry', async ({ page }) => {
	await page.unroute('**/api/v1/posts?*');
	await page.route('**/api/v1/posts?*', (route) =>
		route.fulfill({ status: 500, json: { error: 'something went wrong' } })
	);
	await page.goto('/forums');
	await expect(page.getByRole('button', { name: 'Try again' }).first()).toBeVisible();
});

test('desktop shows feeds side by side, each with its own forum', async ({ page }) => {
	await page.goto('/forums');
	const all = page.getByRole('region', { name: 'All forums feed' });
	const single = page.getByRole('region', { name: 'Single-family feed' });
	await expect(all).toBeVisible();
	await expect(single).toBeVisible();
	// Picking a forum in one column leaves the other alone.
	await single.getByRole('link', { name: 'Land' }).click();
	await expect(page.getByRole('region', { name: 'Land feed' })).toBeVisible();
	await expect(all).toBeVisible();
	// Closing a column frees a slot for another.
	await page.getByRole('button', { name: 'Close Land feed' }).click();
	await expect(page.getByRole('region', { name: 'Land feed' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Add feed' }).click();
	await expect(page.locator('section[aria-label$=" feed"]')).toHaveCount(2);
});

test('phones get one feed', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/forums');
	await expect(
		page.locator('article').filter({ hasText: 'Would you take this deal?' })
	).toHaveCount(1);
	await expect(page.getByRole('button', { name: 'Add feed' })).toHaveCount(0);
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
	const feedRegion = page.getByRole('region', { name: 'All forums feed' });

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
		.getByRole('region', { name: 'All forums feed' })
		.getByRole('button', { name: 'Counter' })
		.click();
	await expect(page).toHaveURL(/\/auth/);
});
