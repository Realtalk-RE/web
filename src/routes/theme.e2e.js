import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../tests/support/visitor.js';

const theme = (page) => page.locator('html');

for (const width of [390, 1440]) {
	test(`the site starts light on a dark device and remembers dark mode, at ${width}px`, async ({
		page
	}) => {
		await visitAsGuest(page);
		await page.route('https://tiles.openfreemap.org/**', (route) => route.abort());
		await page.emulateMedia({ colorScheme: 'dark' });
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/portfolio');
		await expect(theme(page)).toHaveAttribute('data-theme', 'light');
		await expect(page.locator('.app-shell__main')).toHaveCSS(
			'background-color',
			'rgb(255, 255, 255)'
		);

		const menu = page.getByRole('button', { name: /menu/i }).filter({ visible: true }).first();
		await menu.click();
		const dark = page.getByRole('switch', { name: 'Dark mode' });
		await expect(dark).toHaveAttribute('aria-checked', 'false');
		await dark.click();
		await expect(theme(page)).toHaveAttribute('data-theme', 'dark');
		await expect(page.locator('.app-shell__main')).toHaveCSS('background-color', 'rgb(20, 23, 29)');

		await open(page, '/learn');
		await expect(theme(page)).toHaveAttribute('data-theme', 'dark');
		await menu.click();
		await expect(dark).toHaveAttribute('aria-checked', 'true');
		await dark.click();
		await page.reload();
		await expect(theme(page)).toHaveAttribute('data-theme', 'light');
	});
}
