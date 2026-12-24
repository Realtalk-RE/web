import { expect, test } from '@playwright/test';

const NO_KEYS_ON_THIS_COMPUTER = 'svelte-clerk: Clerk keys are missing from your environment.';

async function openSignedOut(page, { guestSeconds = 0 } = {}) {
	const errors = [];
	page.on('pageerror', (error) => {
		if (!error.message.startsWith(NO_KEYS_ON_THIS_COMPUTER)) errors.push(error.message);
	});
	page.on('console', (message) => {
		if (message.text().includes('effect_update_depth_exceeded')) errors.push(message.text());
	});
	await page.addInitScript((seconds) => {
		window.Clerk = {
			status: 'ready',
			loaded: true,
			session: null,
			load: () => Promise.resolve(),
			addListener: (listener) =>
				listener({ client: {}, session: null, user: null, organization: null })
		};
		if (seconds) localStorage.setItem('rt-guest-seconds', String(seconds));
	}, guestSeconds);
	await page.route('**/api/v1/**', (route) => route.fulfill({ status: 404, json: {} }));
	return errors;
}

const appFrame = (page) => page.locator('.app-frame');

async function settle(page, errors) {
	await page.waitForTimeout(1000);
	expect(errors).toEqual([]);
}

test('opening and closing sign in locks and frees the page without looping', async ({ page }) => {
	const errors = await openSignedOut(page);
	await page.goto('/');
	await page.waitForFunction(() => localStorage.getItem('rt-guest-seconds'));
	await page.evaluate(() => {
		const link = document.createElement('a');
		link.href = '/auth';
		link.id = 'open-sign-in';
		link.textContent = 'Open sign in';
		document.querySelector('.app-frame').prepend(link);
	});
	await page.locator('#open-sign-in').click();
	const dialog = page.getByRole('dialog', { name: 'Sign in' });
	await expect(dialog).toBeVisible();
	await settle(page, errors);
	await expect(page).toHaveURL(/\/$/);
	await expect(appFrame(page)).toHaveAttribute('inert');
	await dialog.getByRole('button', { name: 'Close' }).click();
	await expect(dialog).toBeHidden();
	await settle(page, errors);
	await expect(appFrame(page)).not.toHaveAttribute('inert');
});

test('the guest time limit asks for sign in without looping', async ({ page }) => {
	const errors = await openSignedOut(page, { guestSeconds: 60 });
	await page.goto('/');
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible({ timeout: 15000 });
	await settle(page, errors);
	await expect(appFrame(page)).toHaveAttribute('inert');
});
