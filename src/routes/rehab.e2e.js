import { expect, test } from '@playwright/test';

test('the Rehab estimator asks a depth per room and never calls a cost a profit', async ({
	page
}) => {
	await page.goto('/analyze/rehab?sections=kitchen,windows&level=mixed&kitchenLevel=full');
	await expect(page.getByRole('heading', { name: 'What’s in the rehab?' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Where these numbers come from' })).toBeVisible();
	const run = page.getByRole('button', { name: 'Run my numbers' });
	const question = page.locator('.rt-calc-step__question');
	const asked = [];
	for (let i = 0; i < 20; i += 1) {
		const now = await question.innerText();
		asked.push(now);
		const skip = page.locator('.rt-calc-step__foot button').last();
		const next = page.locator('.rt-calc-step__row button').last();
		const last = await run.isVisible();
		if (await next.isEnabled()) await next.click();
		else await skip.click();
		if (last) break;
		await expect(question).not.toHaveText(now);
	}
	expect(asked).toContain('How much work does the kitchen need?');
	expect(asked).toContain('How many windows are you replacing?');
	await expect(page.locator('.rt-receipt')).toContainText('Overhead and profit · 43%');
	await expect(page.getByText('This deal makes money')).toHaveCount(0);
});

test('a calculator that shows a cost has no profit bar, and a deal still does', async ({
	page
}) => {
	for (const id of ['taxes', 'home-cost', 'afford', 'freedom-number']) {
		await page.goto(`/analyze/${id}`);
		await expect(page.locator('.rt-calc-step__question').first()).toBeVisible();
		await expect(page.locator('.rt-calc-bar')).toHaveCount(0);
	}
	await page.goto('/analyze/commercial');
	await expect(page.locator('.rt-calc-bar')).toBeVisible();
});

test('a finished rehab estimate can leave parts off or take your own price', async ({ page }) => {
	await page.goto('/analyze/rehab?sections=kitchen,roof&level=moderate&sqft=1500&from=result');
	await page.getByRole('button', { name: 'Adjust this estimate' }).click();
	const sheet = page.getByRole('dialog', { name: 'Adjust this estimate' });
	const total = sheet.locator('.rehab-adjust__total b');
	const before = await total.innerText();
	await sheet.getByRole('button', { name: 'Leave off: Roof' }).click();
	await expect(total).not.toHaveText(before);
	await sheet.getByLabel('Kitchens', { exact: true }).fill('30000');
	await sheet.getByRole('button', { name: 'Done' }).click();
	const receipt = page.locator('.rt-receipt');
	await expect(receipt).toContainText('Your prices');
	await expect(receipt).toContainText('$30,000');
	await expect(receipt).not.toContainText('Roof');
});

test('a finished rehab goes to the Deal funnel or the forums from one section', async ({
	page
}) => {
	await page.goto('/analyze/rehab?sections=kitchen,roof&level=moderate&sqft=1500&from=result');
	const finish = page.getByRole('region', { name: 'What do you want to do with this estimate?' });
	await finish.getByRole('button', { name: 'Post in the forums' }).click();
	await expect(finish.getByRole('button', { name: /^Post to / })).toBeVisible();
	await finish.getByRole('button', { name: 'Cancel' }).click();
	await finish.getByRole('textbox', { name: 'Property address' }).fill('9 Oak St, Mesa, AZ 85201');
	await finish.getByRole('button', { name: 'Add to my Deal funnel' }).click();
	await finish.getByRole('link', { name: 'See it in my Deal funnel' }).click();
	await expect(page.getByRole('group', { name: /^Analyze, 1 deal/ })).toContainText('9 Oak St');
});
