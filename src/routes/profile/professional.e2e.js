import { expect, test } from '@playwright/test';
import { visitAsGuest } from '../../../tests/support/visitor.js';

const HANDLE = 'danacolumbus';
const review = (id, name, body) => ({ id, name, body, created_at: '2026-12-20T10:00:00Z' });
const post = (id, body) => ({
	id,
	handle: HANDLE,
	avatar_url: '',
	category: 'general',
	city_label: '',
	sentiment: '',
	body,
	created_at: '2026-12-10T10:00:00Z',
	reactions: {}
});

const PROFILE = {
	handle: HANDLE,
	avatar_url: '',
	display_name: 'Dana',
	bio: 'Helps first-time investors find a duplex they can live in.',
	location: 'Columbus, Ohio',
	joined_at: '2026-02-01T00:00:00Z',
	posts: 2,
	followers: 489,
	following: 303
};
const TRADE = {
	certified_since: '2026-02-01',
	helps_with: ['House hacks', 'Duplexes', 'First purchase'],
	rating: 4.9,
	reviews: [
		review('r1', 'Priya', 'Talked me out of a bad foundation. That saved me.'),
		review('r2', 'Marcus', 'Knew every street.')
	],
	business: {
		name: 'Front Door Homes',
		about: 'A small Columbus brokerage.',
		rating: 4.8,
		review_count: 51,
		reviews: [review('r3', 'Tasha', 'Fast paperwork.')]
	}
};

async function openProfile(page, extra = {}) {
	await visitAsGuest(page);
	await page.route('**/api/v1/**', (route) => {
		const { pathname } = new URL(route.request().url());
		if (pathname.endsWith(`/profiles/${HANDLE}`))
			return route.fulfill({
				json: {
					profile: { ...PROFILE, ...extra },
					posts: [post('p1', 'Duplex in Clintonville'), post('p2', 'Rates fell again')]
				}
			});
		if (pathname.endsWith('/people'))
			return route.fulfill({
				json: { people: [{ handle: HANDLE, role: 'agent', market: '' }], has_more: false }
			});
		return route.fulfill({ json: {} });
	});
	await page.goto(`/profile/${HANDLE}`);
	await expect(page.getByRole('heading', { name: 'Dana', level: 1 })).toBeVisible();
}

const tabNames = (page) => page.getByRole('tablist', { name: 'Profile' }).getByRole('tab');

test('a professional shows their trade, card and reviews', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openProfile(page, TRADE);
	await expect(tabNames(page)).toHaveText(['Helps with', 'Business', 'Posts', 'About']);
	await expect(page.getByText('House hacks', { exact: true })).toBeVisible();
	await expect(page.getByRole('region', { name: 'RealTalk certified' })).toContainText(
		'Certified since February 2026'
	);
	const reviews = page.getByRole('region', { name: 'Reviews' });
	await expect(reviews).toContainText('Priya');
	await reviews.getByRole('button', { name: 'See more' }).click();
	await expect(reviews).toContainText('Marcus');
	await reviews.getByRole('button', { name: 'Front Door Homes' }).click();
	await expect(reviews).toContainText('Tasha');
	await page.getByRole('button', { name: /Front Door Homes.*51 reviews/s }).click();
	await expect(page.getByText('A small Columbus brokerage.')).toBeVisible();
});

test('nothing is claimed for a member without trade details', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openProfile(page);
	await expect(page.getByText('Agent', { exact: true })).toBeVisible();
	await expect(tabNames(page)).toHaveText([
		'Posts',
		'Replies',
		'Articles',
		'Doors',
		'Town',
		'About'
	]);
	await expect(page.getByRole('region', { name: 'RealTalk certified' })).toHaveCount(0);
	await expect(page.getByRole('img', { name: 'Verified' })).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Reviews' })).toHaveCount(0);
});

test('search narrows the member’s posts', async ({ page }) => {
	await openProfile(page, TRADE);
	await page.getByRole('button', { name: 'Search posts' }).click();
	await page
		.getByRole('searchbox')
		.or(page.locator('.profile__search input'))
		.first()
		.fill('duplex');
	await expect(page.getByText('Duplex in Clintonville')).toBeVisible();
	await expect(page.getByText('Rates fell again')).toHaveCount(0);
});
