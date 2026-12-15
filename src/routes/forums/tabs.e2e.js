import { expect, test } from '@playwright/test';

for (const width of [1280, 1600])
	test(`Market Chat tabs are the same width at ${width}px`, async ({ page }) => {
		await page.addInitScript(() => {
			window.Clerk = {
				status: 'ready',
				loaded: true,
				session: null,
				load: () => new Promise(() => {})
			};
		});
		await page.route('**/api/v1/posts**', (route) => route.fulfill({ json: { posts: [] } }));
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/');
		const tabs = page.getByRole('navigation', { name: 'Market Chat categories' }).getByRole('link');
		await expect(tabs).toHaveCount(6);
		const widths = await tabs.evaluateAll((all) =>
			all.map((tab) => tab.getBoundingClientRect().width)
		);
		expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1);
		const edges = await tabs
			.locator('.rt-category-tabs__label')
			.evaluateAll((all) => all.map((label) => label.getBoundingClientRect()));
		edges.slice(1).forEach((label, i) => expect(label.left).toBeGreaterThan(edges[i].right));
	});
