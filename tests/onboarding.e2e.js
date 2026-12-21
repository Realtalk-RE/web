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

const INTRO = 'We show the math. You make the call.';

async function openIntro(page) {
	await page.goto('/welcome');
	await expect(page.getByRole('heading', { level: 1, name: INTRO })).toBeFocused();
}

async function openWelcome(page) {
	await openIntro(page);
	await page.getByRole('button', { name: 'Get started' }).click();
	await expect(page.getByRole('heading', { name: 'Where are you located?' })).toBeFocused();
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

test('the intro shows the site at work, and back from the first question returns to it', async ({
	page
}) => {
	await openIntro(page);
	const stage = page.getByRole('img', { name: /An example of RealTalk at work/ });
	for (const beat of ['map', 'numbers', 'owners', 'news']) {
		await expect(stage).toHaveAttribute('data-beat', beat, { timeout: 10000 });
	}
	await page.getByRole('button', { name: 'Get started' }).click();
	await page.getByRole('button', { name: 'Back' }).click();
	await expect(page.getByRole('heading', { name: INTRO })).toBeFocused();
});

test('the intro can be paused', async ({ page }) => {
	await openIntro(page);
	await page.getByRole('button', { name: 'Pause the example' }).click();
	const stage = page.getByRole('img', { name: /An example of RealTalk at work/ });
	const beat = await stage.getAttribute('data-beat');
	await page.waitForTimeout(5000);
	await expect(stage).toHaveAttribute('data-beat', beat);
	await expect(page.getByRole('button', { name: 'Play the example' })).toBeVisible();
});

test('the intro can be skipped', async ({ page }) => {
	await openIntro(page);
	await page.getByRole('button', { name: 'Skip' }).click();
	await expect(page).not.toHaveURL(/welcome/);
});

test('reduced motion shows the finished picture with nothing moving', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openIntro(page);
	await expect(page.getByRole('img', { name: /An example of RealTalk at work/ })).toHaveAttribute(
		'data-beat',
		'owners'
	);
	await expect(page.getByRole('button', { name: 'Pause the example' })).toHaveCount(0);
});

test('a member who already answered goes straight to the questions', async ({ page }) => {
	await page.addInitScript(() =>
		localStorage.setItem('rt-member-journey', JSON.stringify({ experience: 'new', goals: [] }))
	);
	await page.goto('/welcome');
	await expect(page.getByRole('heading', { name: 'Where are you located?' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Back' })).toHaveCount(0);
});
