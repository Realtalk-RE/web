import { expect, test } from '@playwright/test';

const post = (n, platform, extra = {}) => ({
	id: `${platform}:coach:${n}`,
	platform,
	creator: `Creator ${n}`,
	title: `Creator headline ${n}`,
	text: 'Text',
	url: `https://example.com/${platform}/${n}`,
	image_url: '',
	published_at: new Date(Date.now() - n * 3600000).toISOString(),
	...extra
});

const posts = [
	post(1, 'youtube', { image_url: '/design/homes/indy-duplex.svg' }),
	post(2, 'x', { title: '', text: 'A short post about rent' }),
	post(3, 'podcast'),
	post(4, 'tiktok')
];

async function signedOut(page) {
	await page.addInitScript(() => {
		window.Clerk = {
			status: 'ready',
			loaded: true,
			session: null,
			user: null,
			load: () => Promise.resolve(),
			addListener: (listener) =>
				listener({ client: {}, session: null, user: null, organization: null })
		};
	});
}

test.describe('posts from the creators we follow', () => {
	for (const width of [390, 1440]) {
		test(`show in the feed with their name and a link out at ${width}px`, async ({ page }) => {
			await signedOut(page);
			await page.setViewportSize({ width, height: 900 });
			await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
			await page.route('**/api/v1/feed/creators', (route) => route.fulfill({ json: { posts } }));
			await page.goto('/');
			const cards = page.getByRole('region', { name: 'Creators we follow' });
			await expect
				.poll(async () => {
					await page
						.locator('.feed__col')
						.evaluateAll((columns) =>
							columns.forEach((column) => column.scrollTo(0, column.scrollHeight))
						);
					await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
					return cards.count();
				})
				.toBe(3);
			await expect(cards.filter({ hasText: 'A short post about rent' })).toContainText('Creator 2');
			const watch = page.getByRole('link', { name: 'Watch on YouTube' });
			await expect(watch).toHaveAttribute('href', 'https://example.com/youtube/1');
			await expect(watch).toHaveAttribute('target', '_blank');
		});
	}
});

test.describe('ideas from books', () => {
	for (const width of [390, 1440]) {
		test(`credit the book and link to our own tool at ${width}px`, async ({ page }) => {
			await signedOut(page);
			await page.setViewportSize({ width, height: 900 });
			await page.route('**/api/v1/feed/concepts', (route) =>
				route.fulfill({
					json: {
						concepts: [
							{
								id: 'buy-right',
								title: 'Buy right',
								text: 'Pay less than it is worth.',
								book: 'A Book',
								author: 'An Author',
								link: { label: 'Run a deal', href: '/analyze/brrrr' }
							}
						]
					}
				})
			);
			await page.goto('/');
			const idea = page.getByRole('region', { name: 'From the bookshelf' });
			await expect(idea).toHaveCount(1);
			await expect(idea).toContainText('Idea from A Book by An Author');
			await expect(idea.getByRole('link', { name: 'Run a deal' })).toHaveAttribute(
				'href',
				'/analyze/brrrr'
			);
		});
	}
});
