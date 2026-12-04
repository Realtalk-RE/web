import { expect, test } from '@playwright/test';

// The Master Spec features added in December 2026 (docs/server-todo.md). The API is mocked or
// absent: these check the website side only.

test('sign-in needs the 18+ and terms box before anything is sent', async ({ page }) => {
	await page.goto('/auth');
	const google = page.getByRole('button', { name: 'Continue with Google' });
	await expect(google).toBeDisabled();
	await page.getByLabel('Email').fill('someone@example.com');
	await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeDisabled();
	await page.getByText("I'm 18 or older and agree to the Terms and Privacy Policy").click();
	await expect(google).toBeEnabled();
	await expect(page.getByRole('button', { name: 'Continue', exact: true })).toBeEnabled();
	await expect(page.getByRole('link', { name: 'Our promise' })).toHaveAttribute('href', '/promise');
});

test('signing in from a page comes back to it', async ({ page }) => {
	await page.goto('/vault');
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page).toHaveURL(/\/auth\?next=%2Fvault$/);
});

test('footer carries the ownership line, the license line and the new pages', async ({ page }) => {
	await page.goto('/companies');
	await expect(page.getByRole('heading', { name: 'Our companies' })).toBeVisible();
	await expect(page.getByText('NMLS #2142653. Equal Housing Opportunity.')).toBeVisible();
	await expect(
		page.getByText('The One Brokerage · NMLS #2142653 · Equal Housing Opportunity')
	).toBeVisible();
	await expect(page.getByRole('link', { name: 'Our promise' }).first()).toBeVisible();
	await page.goto('/promise');
	await expect(page.getByRole('heading', { name: 'You will not be pitched' })).toBeVisible();
});

test('the Deal Funnel moves a deal through Analyze, Offer and Escrow to My Vault', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem(
			'rt_analyze_properties',
			JSON.stringify([
				{
					address: '12 Elm St, Phoenix, AZ 85001',
					price: '300000',
					rent: '2200',
					down: '25',
					rate: '7',
					term: '30',
					tax: '',
					ins: '',
					rentSource: '',
					details: null,
					savedAt: '2026-12-01T10:00:00Z'
				}
			])
		);
	});
	await page.goto('/funnel');
	await expect(page.getByRole('heading', { name: 'Deal Funnel', level: 1 })).toBeVisible();
	const progress = page.getByRole('list', { name: 'Deal Funnel: step 1 of 4, Analyze' });
	for (const name of ['1. Analyze', '2. Offer', '3. Escrow', '4. Closed'])
		await expect(progress.getByText(name, { exact: true })).toBeVisible();
	await expect(progress.getByRole('link', { name: 'My Vault' })).toHaveAttribute('href', '/vault');
	const lit = () => progress.locator('.dashes__step--on');
	await expect(lit()).toHaveCount(1);

	const analyze = page.getByRole('region', { name: 'Step 1: Analyze' });
	await expect(analyze.getByRole('link', { name: '12 Elm St, Phoenix, AZ 85001' })).toBeVisible();
	await expect(analyze.getByRole('link', { name: 'Open the calculator' })).toHaveAttribute(
		'href',
		'/analyze'
	);
	await analyze.getByRole('button', { name: 'Make an offer' }).click();

	const offerSheet = page.getByRole('dialog', { name: 'Offer checklist' });
	await expect(offerSheet.getByRole('link', { name: 'Email The One Brokerage' })).toHaveAttribute(
		'href',
		/^mailto:Intake@TheOneBrokerage\.com/
	);
	await expect(offerSheet.getByText('NMLS #2142653')).toBeVisible();
	await offerSheet.getByRole('button', { name: 'Done' }).last().click();

	await expect(
		page.getByRole('list', { name: 'Deal Funnel: step 2 of 4, Offer' }).locator('.dashes__step--on')
	).toHaveCount(2);
	const offer = page.getByRole('region', { name: 'Step 2: Offer' });
	await offer.getByRole('button', { name: 'Offer accepted: go to Escrow' }).click();
	const escrowSheet = page.getByRole('dialog', { name: 'Escrow checklist' });
	await expect(escrowSheet.getByRole('heading', { name: 'Get it inspected' })).toBeVisible();
	await escrowSheet.getByRole('button', { name: 'Done' }).last().click();

	const escrow = page.getByRole('region', { name: 'Step 3: Escrow' });
	await escrow.getByRole('button', { name: 'Closed: move to My Vault' }).click();
	await expect(page).toHaveURL(/\/vault$/);
	const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('rt_vault_deals')));
	expect(Object.values(stored)[0].stage).toBe('vault');
	const draft = await page.evaluate(() => sessionStorage.getItem('rt-vault-draft'));
	expect(draft).toBeNull();
});

test('free guides page lists the guides, and /freebies goes there', async ({ page }) => {
	await page.goto('/freebies');
	await expect(page).toHaveURL(/\/guides$/);
	await expect(page.getByRole('heading', { name: 'Free guides', level: 1 })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'The Deal Analysis Checklist' })).toBeVisible();
});

test('mentorship lists the four programs', async ({ page }) => {
	await page.goto('/mentorship');
	for (const name of [
		'The GreeneHouse',
		'The DG Mastermind',
		'The Spartan League',
		'1-on-1 with David'
	])
		await expect(page.getByRole('heading', { name })).toBeVisible();
});

test('sitemap lists calculators and markets', async ({ request }) => {
	const res = await request.get('/sitemap.xml');
	expect(res.ok()).toBe(true);
	const body = await res.text();
	expect(body).toContain('/analyze/cash-flow</loc>');
	expect(body).toContain('/markets/PHX</loc>');
	expect(body).toContain('/guides</loc>');
});

test('old WordPress addresses redirect permanently', async ({ request }) => {
	const res = await request.get('/privacy-policy/', { maxRedirects: 0 });
	expect(res.status()).toBe(301);
	expect(res.headers().location).toBe('/privacy');
});

test('rates stay hidden while the feature is off', async ({ page }) => {
	await page.route('**/api/v1/rates', (route) =>
		route.fulfill({
			json: { as_of: new Date().toISOString(), rates: [{ type: 'dscr', rate: 7.125 }] }
		})
	);
	await page.goto('/analyze/cash-flow');
	await expect(page.getByText('Today’s One Brokerage')).toHaveCount(0);
	const res = await page.goto('/rates');
	expect(res.status()).toBe(404);
});

test('a calculator result can be saved as a deal card image', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'canShare', { value: undefined });
	});
	await page.goto('/analyze/cash-flow?price=300000&rent=2400&down=25&rate=7&from=result');
	const button = page.getByRole('button', { name: 'Share as image' });
	await expect(button).toBeVisible();
	const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
	expect(download.suggestedFilename()).toBe('cash-flow-deal.png');
	const path = await download.path();
	const fs = await import('node:fs');
	const bytes = fs.readFileSync(path);
	expect(bytes.subarray(1, 4).toString()).toBe('PNG');
	if (process.env.CARD_OUT) fs.copyFileSync(path, process.env.CARD_OUT);
});

test('Deal Funnel has its own tab; My Vault is its own page', async ({ page }) => {
	await page.setViewportSize({ width: 1200, height: 900 });
	await page.goto('/');
	await page.getByRole('navigation', { name: 'Sections' }).getByText('Deal Funnel').click();
	await expect(page).toHaveURL(/\/funnel$/);
	await expect(page.getByRole('heading', { name: 'Deal Funnel', level: 1 })).toBeVisible();
	await page.goto('/vault');
	await expect(page.getByRole('heading', { name: 'My Vault', level: 1 })).toBeVisible();
	await page.goto('/vault?tab=deals');
	await expect(page).toHaveURL(/\/funnel$/);
	await page.goto('/portfolio');
	await expect(page).toHaveURL(/\/vault$/);
});
