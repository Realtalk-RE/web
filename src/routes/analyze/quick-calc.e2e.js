import { expect, test } from '@playwright/test';

const filled =
	'/analyze/cash-flow?address=12+Elm+St&price=100000&down=25&rate=6.75&term=30&rent=3000&picked=1';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => sessionStorage.clear());
});

test('arrow navigation can return to the address field', async ({ page }) => {
	await page.goto(filled);
	await page.locator('.quick__row').filter({ hasText: 'Bedrooms' }).click();
	await page.keyboard.press('ArrowUp');
	await expect(page.getByLabel('Property address')).toBeFocused();
});

test('mortgage choices do not reveal clear without hover or keyboard focus', async ({ page }) => {
	await page.goto(filled);
	await page.locator('.quick__row').filter({ hasText: 'Loan term' }).click();
	await page.mouse.move(0, 0);
	await expect(page.getByRole('button', { name: 'Clear Loan term' })).toBeHidden();
	await expect(page.getByRole('radio', { name: '30 years' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
});

test('estimated expenses fill in and complete the flow', async ({ page }) => {
	await page.goto(filled);
	await page.locator('.quick__row').filter({ hasText: 'Property tax' }).click();
	await page.keyboard.press('Enter');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Deal result' })).toBeVisible();
	await expect(page.locator('.bars__row')).toHaveCount(6);
	await expect(page.locator('.bars__track').first()).toBeVisible();
});

test('the chart switch stays below both chart views', async ({ page }) => {
	await page.goto(filled);
	const chartSwitch = page.getByRole('group', { name: 'Chart style' });
	const bars = await page.locator('.bars').boundingBox();
	const belowBars = await chartSwitch.boundingBox();
	expect(belowBars.y).toBeGreaterThan(bars.y + bars.height);
	await chartSwitch.getByRole('button', { name: 'Lines' }).click();
	await expect(page.locator('.strategy-chart')).toBeVisible();
	const lines = await page.locator('.strategy-chart').boundingBox();
	const belowLines = await chartSwitch.boundingBox();
	expect(belowLines.y).toBeGreaterThan(lines.y + lines.height);
});

test('a required field cannot move on empty or at zero', async ({ page }) => {
	await page.goto(filled);
	await page.locator('.quick__row').filter({ hasText: 'Rent' }).click();
	await page.getByRole('button', { name: 'Clear', exact: true }).click();
	const next = page.locator('.quick__pad-actions').getByRole('button').last();
	await expect(next).toBeDisabled();
	await page.keyboard.press('0');
	await expect(page.getByText('Rent can’t be 0.')).toBeVisible();
	await expect(next).toBeDisabled();
});

test('tax and insurance take a typed zero', async ({ page }) => {
	await page.goto(filled);
	await page.locator('.quick__row').filter({ hasText: 'Property tax' }).click();
	await page.keyboard.press('0');
	const next = page.locator('.quick__pad-actions').getByRole('button').last();
	await expect(next).toBeEnabled();
});
