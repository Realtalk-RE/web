import { expect, test } from '@playwright/test';

for (const width of [390, 1440]) {
	test.describe(`the book shelf at ${width}px`, () => {
		test.beforeEach(async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto('/podcasts?tab=books');
			await expect(page.locator('.rt-book-shelf__strip--ready')).toBeVisible();
		});

		const title = (page, name) =>
			page
				.getByRole('group', { name: 'David Greene’s books' })
				.getByRole('button', { name, exact: true });

		test('dragging moves the books and arrow keys step through them', async ({ page }) => {
			await expect(title(page, 'Better Than Cash Flow')).toHaveAttribute('aria-pressed', 'true');
			await expect(page.locator('[data-book]')).toHaveCount(8);

			const room = page.locator('.rt-book-shelf__room');
			await room.scrollIntoViewIfNeeded();
			const box = await room.boundingBox();
			const x = box.x + box.width / 2;
			const y = box.y + box.height / 2;
			await page.mouse.move(x, y);
			await page.mouse.down();
			await page.mouse.move(x - box.height * 0.28, y, { steps: 12 });
			await page.waitForTimeout(150);
			await page.mouse.up();
			await expect(title(page, 'The Sneaky Rental Strategy')).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			await expect(page.locator('.rt-book-reader')).toHaveCount(0);

			await title(page, 'The Sneaky Rental Strategy').press('ArrowRight');
			await expect(title(page, 'Sold')).toHaveAttribute('aria-pressed', 'true');
			await expect(page.getByRole('link', { name: 'Read the summary' })).toHaveAttribute(
				'href',
				'/learn/books/sold'
			);
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - window.innerWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);
		});

		test('the front book opens, turns its pages and closes', async ({ page }) => {
			await page.locator('.rt-book-shelf__book--front').click();
			const reader = page.getByRole('region', { name: 'Inside Better Than Cash Flow' });
			await expect(reader).toBeVisible();
			await reader.getByRole('button', { name: 'Next page' }).click();
			await expect(reader.getByText('1 of 6')).toBeVisible();
			await expect(reader.getByRole('heading', { name: 'The big idea' })).toBeVisible();
			await page.keyboard.press('ArrowRight');
			await expect(reader.getByText('2 of 6')).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(reader).toHaveCount(0);
		});
	});
}
