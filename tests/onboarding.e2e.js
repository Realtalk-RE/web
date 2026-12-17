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
		cta: 'Start my learning path'
	},
	{
		pick: 'I’ve done a deal or two',
		headline: 'Make the next deal better than the last.',
		cta: 'Start my learning path'
	},
	{
		pick: 'I run a portfolio',
		headline: 'Your portfolio, your markets and your news in one morning check.',
		cta: 'Start my learning path'
	}
];

async function openWelcome(page) {
	await page.goto('/welcome');
	await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
}

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		for (const tier of TIERS) {
			test(`${tier.pick} sees their why`, async ({ page }) => {
				await openWelcome(page);
				for (let skipped = 0; skipped < 6; skipped += 1) {
					await page.getByRole('button', { name: 'Skip this one' }).click();
				}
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
	await openWelcome(page);
	for (let skipped = 0; skipped < 6; skipped += 1) {
		await page.getByRole('button', { name: 'Skip this one' }).click();
	}
	await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
});

test('the first questions are asked in order with a type dropdown that has Other', async ({
	page
}) => {
	await openWelcome(page);
	await expect(page.getByRole('heading', { name: 'Where are you located?' })).toBeVisible();
	await page.getByRole('button', { name: 'Skip this one' }).click();
	await expect(
		page.getByRole('heading', { name: 'Which markets are you interested in?' })
	).toBeVisible();
	await page.getByRole('button', { name: 'Skip this one' }).click();
	await expect(page.getByRole('heading', { name: 'What do you invest in?' })).toBeVisible();
	await page.getByRole('button', { name: /Type of investing/ }).click();
	for (const label of ['Commercial', 'Small multifamily', 'Fixing and flipping', 'Other']) {
		await expect(page.getByRole('option', { name: new RegExp(label) })).toBeVisible();
	}
	await page.getByRole('option', { name: 'Other' }).click();
	await expect(page.getByLabel('Tell us what')).toBeVisible();
});

test('finishing the questions seeds the feed and keeps the answers', async ({ page }) => {
	await openWelcome(page);
	await page.getByLabel('Town or city').fill('Phoenix, AZ');
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.getByRole('button', { name: 'Skip this one' }).click();
	await page.getByRole('button', { name: /Type of investing/ }).click();
	await page.getByRole('option', { name: 'Fixing and flipping' }).click();
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.getByRole('button', { name: '2 to 20 doors' }).click();
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.getByRole('button', { name: 'Skip this one' }).click();
	await page.getByRole('button', { name: 'Ready to buy now' }).click();
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.getByRole('radio', { name: /I’ve done a deal or two/ }).click();
	await page.getByRole('button', { name: 'Continue' }).click();
	await page.getByRole('button', { name: 'Continue' }).click();
	const stored = await page.evaluate(() => ({
		prefs: JSON.parse(localStorage.getItem('rt-feed-prefs')),
		journey: JSON.parse(localStorage.getItem('rt-member-journey'))
	}));
	expect(stored.prefs.tools).toEqual(['numbers', 'portfolio']);
	expect(stored.prefs.news).toContain('local');
	expect(stored.journey).toMatchObject({
		location: 'Phoenix, AZ',
		investType: 'flipping',
		doors: 'few',
		timeline: 'now',
		experience: 'some'
	});
});
