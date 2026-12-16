import { expect, test } from '@playwright/test';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'tablet', width: 820, height: 1180 },
	{ name: 'desktop', width: 1440, height: 900 }
];

const TIERS = [
	{
		pick: 'I’m new',
		headline: 'You don’t have to risk money to learn this.',
		cta: 'Practice on a real deal'
	},
	{
		pick: 'I’ve done a deal or two',
		headline: 'Make the next deal better than the last.',
		cta: 'Open the calculators'
	},
	{
		pick: 'I run a portfolio',
		headline: 'Your portfolio, your markets and your news in one morning check.',
		cta: 'Open My doors'
	}
];

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		for (const tier of TIERS) {
			test(`${tier.pick} sees their why`, async ({ page }) => {
				await page.goto('/welcome');
				await page.getByRole('radio', { name: new RegExp(tier.pick) }).click();
				await page.getByRole('button', { name: 'Continue' }).click();
				await expect(
					page.getByRole('heading', { name: 'What do you want out of it?' })
				).toBeVisible();
				await page.getByRole('button', { name: 'Continue' }).click();
				await expect(page.getByRole('heading', { name: tier.headline })).toBeVisible();
				await expect(page.getByRole('button', { name: tier.cta })).toBeVisible();
				const overflow = await page.evaluate(
					() => document.documentElement.scrollWidth - document.documentElement.clientWidth
				);
				expect(overflow).toBeLessThanOrEqual(0);
			});
		}
	});
}

test('continue is disabled until an experience is picked', async ({ page }) => {
	await page.goto('/welcome');
	await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
});
