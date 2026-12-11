import { expect, test } from '@playwright/test';

test('signed-out visitors are asked to sign in before advertising', async ({ page }) => {
	await page.goto('/ads');
	await expect(page.getByRole('heading', { name: 'Advertise on RealTalk' })).toBeVisible();
	await expect(page.getByText('Sign in to advertise')).toBeVisible();
	await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
});
