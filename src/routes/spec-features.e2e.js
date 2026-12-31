import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../tests/support/visitor.js';

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
});

test('sign-in states the 18+ rule and terms, and needs an email before Continue', async ({
	page
}) => {
	await open(page, '/auth');
	const dialog = page.getByRole('dialog', { name: 'Sign in' });
	await expect(dialog.getByRole('button', { name: 'Continue with Google' })).toBeEnabled();
	await expect(dialog.getByText(/you confirm you're 18 or older and agree to our/)).toBeVisible();
	await expect(dialog.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
	await expect(dialog.getByRole('link', { name: 'Our promise' })).toHaveAttribute(
		'href',
		'/promise'
	);
	const next = dialog.getByRole('button', { name: 'Continue', exact: true });
	await expect(next).toBeDisabled();
	await dialog.getByLabel('Email').fill('someone@example.com');
	await expect(next).toBeEnabled();
});

test('signing in from a page comes back to it', async ({ page }) => {
	await open(page, '/me/profile');
	await page.getByRole('main').getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('dialog', { name: 'Sign in' })).toBeVisible();
	expect(await page.evaluate(() => JSON.stringify(history.state))).toContain('/me/profile');
});

test('footer carries the ownership line, the license line and the new pages', async ({ page }) => {
	await open(page, '/companies');
	await expect(page).toHaveURL(/\/podcasts\?tab=partners$/);
	await expect(page.getByRole('heading', { name: 'Partners', exact: true })).toBeVisible();
	await expect(page.getByText('You never have to use them to use RealTalk.')).toBeVisible();
	await expect(
		page.getByRole('contentinfo').getByRole('link', { name: 'Our companies' })
	).toHaveAttribute('href', '/podcasts?tab=partners');
	const license = page.getByText('The One Brokerage · NMLS #2142653 · Equal Housing Opportunity');
	await expect(license).toHaveCount(2);
	await expect(license.last()).toBeVisible();
	await expect(page.getByRole('link', { name: 'Our promise' }).first()).toBeVisible();
	await open(page, '/promise');
	await expect(page.getByRole('heading', { name: 'You will not be pitched' })).toBeVisible();
});

test('a home goes from the Watchlist tab through the board into My doors', async ({ page }) => {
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
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const rail = page.getByRole('region', { name: 'Watchlist', exact: true });
	await rail.getByRole('link', { name: /12 Elm St/ }).hover();
	await page.getByTitle('Move to Analyze').click();
	const board = page.getByRole('region', { name: 'Deal board' });
	const column = (name) => board.getByRole('group', { name });
	const moveTo = async (from, to) => {
		await column(from)
			.getByRole('button', { name: /^Stage:/ })
			.click();
		await page.getByRole('menuitemradio', { name: to }).click();
	};
	const openDeal = async (name) => {
		await column(name).getByRole('link', { name: '12 Elm St' }).click();
	};
	await expect(column('Analyze, 1 deal').getByText('1', { exact: true })).toHaveCount(1);
	await moveTo('Analyze, 1 deal', 'Offer');
	await expect(page).toHaveURL(/\/deals$/);
	await openDeal('Offer, 1 deal');
	await expect(page).toHaveURL(/\/deals\/property/);
	const sheet = page.getByRole('dialog', { name: 'Your deals' });
	await expect(sheet.getByRole('heading', { name: '12 Elm St', level: 1 })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Email The One Brokerage' }).first()).toHaveAttribute(
		'href',
		/^mailto:Intake@TheOneBrokerage\.com/
	);
	await expect(page.getByText('NMLS #2142653').first()).toBeVisible();
	const ownStep = page.getByRole('textbox', { name: 'Add your own step to Offer' });
	await ownStep.fill('Ask about the roof');
	await ownStep.press('Enter');
	await expect(sheet.getByRole('region', { name: 'Ask about the roof' })).toBeVisible();
	await expect(sheet.getByText('What happens')).toHaveCount(4);
	const approval = sheet.getByRole('region', { name: 'Get pre-approved' });
	await approval.getByRole('button', { name: 'Add the details' }).click();
	await approval.getByRole('textbox', { name: 'Lender' }).fill('Acme');
	await approval.getByLabel('Approved amount').fill('350000');
	await approval.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(approval).toContainText('$350,000');
	await expect(approval).toContainText('Done');
	await expect(sheet.getByRole('region', { name: 'Get an agent' })).toContainText('You’re here');
	await expect(
		page.getByRole('navigation', { name: 'Stages' }).getByRole('link', { name: /^Offer/ })
	).toContainText('1 of 4');

	await page.keyboard.press('Escape');
	await expect(page).toHaveURL(/\/deals$/);
	await expect(sheet).toHaveCount(0);
	await page.getByRole('link', { name: 'Offer steps' }).click();
	await expect(sheet.getByRole('button', { name: /12 Elm St/ })).toBeVisible();
	await sheet.getByRole('link', { name: 'Close' }).click();
	await expect(page).toHaveURL(/\/deals$/);
	await moveTo('Offer, 1 deal', 'Escrow');
	await expect(page).toHaveURL(/\/deals$/);
	await openDeal('Escrow, 1 deal');
	await expect(page).toHaveURL(/\/deals\/property/);
	await expect(page.getByRole('heading', { name: 'Inspection', level: 3 })).toBeVisible();

	await page.goto('/deals');

	await moveTo('Escrow, 1 deal', 'Post closing');
	await column('Post closing, 1 deal')
		.getByRole('button', { name: 'Add it to your vault' })
		.click();
	await expect(page).toHaveURL(/\/portfolio$/);
	const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('rt_vault_deals')));
	expect(Object.values(stored)[0].stage).toBe('vault');
});

test('free guides page lists the guides, and /freebies goes there', async ({ page }) => {
	await open(page, '/freebies');
	await expect(page).toHaveURL(/\/guides$/);
	await expect(page.getByRole('heading', { name: 'Free guides', level: 1 })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'The Deal Analysis Checklist' })).toBeVisible();
});

test('mentorship lists the four programs', async ({ page }) => {
	await open(page, '/mentorship');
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
	await open(page, '/analyze/cash-flow');
	await expect(page.getByText('Today’s One Brokerage')).toHaveCount(0);
	const res = await page.goto('/rates');
	expect(res.status()).toBe(404);
});

test('a calculator result can be saved as a deal card image', async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'canShare', { value: undefined });
	});
	await open(page, '/analyze/rehab?sections=kitchen&level=mixed&kitchenLevel=full&from=result');
	const button = page.getByRole('button', { name: 'Share as image' });
	await expect(button).toBeVisible();
	const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
	expect(download.suggestedFilename()).toBe('rehab-deal.png');
	const path = await download.path();
	const fs = await import('node:fs');
	const bytes = fs.readFileSync(path);
	expect(bytes.subarray(1, 4).toString()).toBe('PNG');
	if (process.env.CARD_OUT) fs.copyFileSync(path, process.env.CARD_OUT);
});

test('the Deal funnel sections are one row on a computer', async ({ page }) => {
	const nav = page.getByRole('navigation', { name: 'Deal funnel', exact: true });
	for (const width of [1024, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/deals');
		await expect(nav.getByRole('link')).toHaveText([
			'My pipeline',
			'My doors',
			'Support services',
			'Watchlist'
		]);
		const links = await nav
			.getByRole('link')
			.evaluateAll((all) => all.map((link) => link.getBoundingClientRect().top));
		for (const top of links) expect(top).toBeCloseTo(links[0], 0);
		expect(
			await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
		).toBeLessThanOrEqual(0);
	}
	await page.goto('/deals/stage/escrow');
	await expect(page.getByRole('dialog', { name: 'Your deals' })).toContainText('Escrow');
});

test('the Deal funnel tab opens the board; old Funnel and Vault links open it', async ({
	page
}) => {
	test.setTimeout(90000);
	await page.setViewportSize({ width: 1200, height: 900 });
	await open(page, '/');
	const sections = page.getByRole('navigation', { name: 'Sections' });
	await expect(sections.getByText('My doors')).toHaveCount(0);
	await sections.getByText('Deal funnel').click();
	await expect(page).toHaveURL(/\/deals$/);
	await expect(page.getByRole('region', { name: 'Deal board' })).toBeVisible();
	const funnel = page.getByRole('navigation', { name: 'Deal funnel', exact: true });
	await expect(funnel.getByRole('link', { name: 'My doors' })).toBeVisible();
	await funnel.getByRole('link', { name: 'Support services' }).click();
	await expect(page).toHaveURL(/\/services$/, { timeout: 15000 });
	await open(page, '/funnel');
	await expect(page).toHaveURL(/\/portfolio$/);
	await open(page, '/vault');
	await expect(page).toHaveURL(/\/deals$/);
	await open(page, '/analyze');
	await expect(page).toHaveURL(/\/analyze\/cash-flow$/);
});

test('the rent estimator finds the rent without asking for rentals', async ({ page }) => {
	await open(page, '/estimators/rent');
	const place = page.getByRole('textbox', { name: 'Address with ZIP, or just a ZIP code' });
	const estimate = page.getByRole('button', { name: 'Estimate rent' });
	await expect(page.getByText(/rentals you’ve found|Rental 1/)).toHaveCount(0);
	await place.fill('44102');
	await estimate.click();
	await expect(page.getByText('Area estimate, 3 bedrooms in 44102')).toBeVisible();
	await expect(page.getByText(/^Area rents: Zillow, .* HUD \d{4}/)).toBeVisible();
	await expect(page.getByRole('link', { name: /^Use \$[\d,]+ in Cash flow$/ })).toBeVisible();
	const size = page.getByRole('textbox', { name: 'Square footage' });
	await size.focus();
	await expect(size).toHaveAttribute('placeholder', '1,400');
	await size.fill('12');
	await estimate.click();
	await expect(page.getByText('Type the size in square feet, like 1,400.')).toBeVisible();
	await size.fill('2,000');
	await estimate.click();
	await expect(page.getByText('Area estimate, 3 bedrooms, 2,000 sq ft in 44102')).toBeVisible();
	await expect(page.getByText(/Adjusted for the square footage/)).toBeVisible();
	await place.fill('11930');
	await estimate.click();
	await expect(page.getByText(/vary too much/)).toBeVisible();
	await expect(page.getByText(/^Area estimate/)).toHaveCount(0);
	await place.fill('99999');
	await estimate.click();
	await expect(page.getByText(/Check the ZIP code/)).toBeVisible();
});

for (const path of ['/estimators/rent', '/estimators/arv', '/analyze/rehab']) {
	test(`every estimator is linked above the title at ${path}`, async ({ page }) => {
		const nav = page.getByRole('navigation', { name: 'Estimators' });
		const title = page.getByRole('heading', { level: 1 });
		for (const width of [1024, 1440]) {
			await page.setViewportSize({ width, height: 900 });
			await open(page, path);
			await expect(nav.getByRole('link')).toHaveCount(8);
			const row = await nav.boundingBox();
			expect((await title.boundingBox()).y).toBeGreaterThanOrEqual(row.y + row.height);
			expect(
				await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
			).toBeLessThanOrEqual(0);
		}
	});
}

test('every newer estimator gives an answer from a ZIP code', async ({ page }) => {
	const tools = [
		['arv', 'Estimate ARV', {}, /^Area estimate, .* in 44102$/],
		['expenses', 'Estimate expenses', { 'Purchase price, $': '200,000' }, 'Monthly expenses'],
		[
			'closing-costs',
			'Estimate closing costs',
			{ 'Price, $': '200,000' },
			'Cash for closing costs'
		],
		['capex', 'Estimate savings', { 'Roof age, years': '22' }, /^Save each month$/],
		['utilities', 'Estimate utilities', {}, 'All utilities']
	];
	for (const [id, button, boxes, answer] of tools) {
		await open(page, `/estimators/${id}`);
		const submit = page.getByRole('button', { name: button });
		await submit.click();
		await expect(page.getByText(/^Add the 5-digit ZIP code/)).toBeVisible();
		await page.getByRole('textbox', { name: /^Address with ZIP/ }).fill('44102');
		for (const [label, value] of Object.entries(boxes))
			await page.getByRole('textbox', { name: label }).fill(value);
		await submit.click();
		await expect(page.getByText(answer)).toBeVisible();
		await expect(page.getByText(/NaN|undefined/)).toHaveCount(0);
	}
	const missing = await page.goto('/estimators/nothing');
	expect(missing.status()).toBe(404);
});

test('Cash flow uses the tax rate for the ZIP code in the address', async ({ page }) => {
	for (const [zip, tax] of [
		['44102', '−$253'],
		['44118', '−$462']
	]) {
		await open(
			page,
			`/analyze/cash-flow?address=12+Elm+St,+Cleveland,+OH+${zip}&price=200000&down=25&rate=7&rent=1900&picked=1`
		);
		await page
			.getByRole('group', { name: 'Display' })
			.getByRole('button', { name: 'List' })
			.click();
		await expect(page.getByText(tax)).toBeVisible();
	}
});

test('a number sent from an estimator wins over the one kept from last time', async ({ page }) => {
	await open(page, '/analyze/cash-flow');
	await page.getByRole('group', { name: 'Display' }).getByRole('button', { name: 'List' }).click();
	const numbers = page.getByRole('region', { name: 'Your numbers' });
	await numbers.getByLabel('Purchase price', { exact: true }).fill('155000');
	await numbers.getByLabel('Rent', { exact: true }).fill('1850');
	await open(page, '/analyze/cash-flow?rent=1650');
	await expect(numbers.getByRole('textbox', { name: /^Rent/ })).toHaveValue('$1,650');
	await expect(numbers.getByLabel('Purchase price', { exact: true })).toHaveValue('$155,000');
});

test('the calculator switches between Keypad and List and remembers it', async ({ page }) => {
	await open(page, '/analyze/cash-flow');
	const display = page.getByRole('group', { name: 'Display' });
	await expect(page.getByRole('heading', { name: 'Property address' })).toBeVisible();
	await display.getByRole('button', { name: 'List' }).click();
	const numbers = page.getByRole('region', { name: 'Your numbers' });
	await numbers.getByLabel('Purchase price', { exact: true }).fill('155000');
	await numbers.getByLabel('Interest rate', { exact: true }).fill('7.125');
	await numbers.getByLabel('Rent', { exact: true }).fill('1850');
	await numbers.getByLabel('Purchase price', { exact: true }).focus();
	await numbers.getByRole('button', { name: 'Purchase price +$10K' }).click();
	await expect(numbers.getByLabel('Purchase price', { exact: true })).toHaveValue('165000');
	await numbers.getByLabel('Purchase price', { exact: true }).press('Enter');
	await expect(numbers.getByLabel('Purchase price', { exact: true })).toHaveValue('$165,000');
	await expect(numbers.getByText('Total ROI')).toBeVisible();
	await page.reload();
	await expect(numbers.getByLabel('Purchase price', { exact: true })).toHaveValue('$165,000');
	await expect(numbers.getByLabel('Vacancy', { exact: true })).toBeHidden();
	await numbers.getByRole('heading', { name: 'Set aside' }).click();
	await expect(numbers.getByLabel('Vacancy', { exact: true })).toBeVisible();
	await display.getByRole('button', { name: 'Keypad' }).click();
	await expect(numbers).toHaveCount(0);
	await expect(page.getByRole('button', { name: /Purchase price/ }).first()).toContainText(
		'$165,000'
	);
});

test('on phones Keypad and List fill the row above the calculator types', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await open(page, '/analyze/cash-flow');
	const display = await page.getByRole('group', { name: 'Display' }).boundingBox();
	const types = await page.getByRole('navigation', { name: 'Calculators' }).boundingBox();
	expect(display.x).toBe(0);
	expect(display.width).toBe(390);
	expect(display.y + display.height).toBeLessThanOrEqual(types.y);
});

test('every deal type opens in the one calculator with its own fields', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('rt-calc-display', 'list'));
	const fields = {
		'short-term': 'adr',
		'mid-term': 'mtrRent',
		'small-multifamily': 'unitRent1',
		'section-8-cash-flow': 'fmr',
		'better-than-cash-flow': 'rent'
	};
	for (const [id, key] of Object.entries(fields)) {
		await open(page, `/analyze/${id}?price=280000`);
		await expect(page).toHaveURL(new RegExp(`/analyze/cash-flow\\?.*method=${id}`));
		await expect(page.locator('#quick-list-price')).toHaveValue('$280,000');
		await expect(page.locator(`#quick-list-${key}`)).toBeVisible();
	}
});

test('the list keeps every summary under the numbers', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('rt-calc-display', 'list'));
	await open(page, '/analyze/cash-flow?price=280000&down=20&rate=7&term=30&rent=2800');
	const numbers = page.getByRole('region', { name: 'Your numbers' });
	const last = await numbers.getByRole('heading', { name: 'The house' }).boundingBox();
	for (const label of ['Total ROI', 'Mortgage']) {
		const box = await numbers.getByText(label, { exact: true }).boundingBox();
		expect(box.y).toBeGreaterThan(last.y);
	}
});

test('Learn tab opens Construction and its topics', async ({ page }) => {
	await open(page, '/');
	await page
		.getByRole('navigation', { name: 'Sections' })
		.getByRole('button', { name: 'Learn' })
		.click();
	await expect(page).toHaveURL(/\/learn$/);
	await page
		.getByRole('region', { name: 'More subjects' })
		.getByRole('link', { name: /Construction/ })
		.click();
	await expect(page.getByRole('heading', { level: 1, name: 'Construction' })).toBeVisible();
	for (const name of [
		'Foundation',
		'Framing',
		'Roof',
		'Plumbing',
		'Electrical',
		'Kitchen',
		'Bathrooms'
	]) {
		await expect(page.getByRole('main').getByText(name, { exact: true }).first()).toBeVisible();
	}
	await open(page, '/learn/construction/plumbing');
	await expect(page.getByRole('heading', { name: 'Common repairs' })).toBeVisible();
	await expect(page.getByText('Fix a running toilet')).toBeVisible();
	await page.getByRole('link', { name: 'Electrical →' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Electrical' })).toBeVisible();

	const missing = await page.goto('/learn/construction/not-a-topic');
	expect(missing?.status()).toBe(404);
});

test('Learn › Markets says coming soon when the data can’t load', async ({ page }) => {
	await visitAsMember(page);
	await page.route('**/api/v1/research/**', (route) => route.fulfill({ status: 502, body: '' }));
	await open(page, '/map/markets');
	await expect(page.getByText('Market research is coming soon')).toBeVisible();
});

test('Market research is for signed-in members', async ({ request }) => {
	const answer = await request.get('/api/v1/research/markets');
	test.skip(answer.ok(), 'This site has no sign-in, so everyone sees the numbers');
	expect(answer.status()).toBe(401);
	expect((await request.get('/api/v1/research/markets/atlanta-ga')).status()).toBe(401);
	expect((await request.get('/api/v1/research/search?q=decatur')).status()).toBe(401);
	const open = await request.get('/api/v1/research/snapshot?ids=atlanta-ga');
	expect(open.ok()).toBe(true);
	expect((await open.json()).markets[0].name).toBe('Atlanta');
});

test('Market research API serves Census data, with full numbers only per market', async ({
	request
}) => {
	const answer = await request.get('/api/v1/research/markets');
	test.skip(answer.status() === 401, 'This site has sign-in on, so only members see the numbers');
	const list = await answer.json();
	expect(list.markets.filter((m) => m.tier === 'primary').length).toBeGreaterThanOrEqual(100);
	expect(list.sources[0].name).toContain('Census');
	const atlanta = list.markets.find((m) => m.id === 'atlanta-ga');
	expect(atlanta.metrics.population).toBeGreaterThan(5_000_000);
	expect(atlanta.metrics.rental_vacancy_rate).toBeUndefined();
	expect(atlanta.scores.cashflow.score).toBeGreaterThan(0);
	expect(atlanta.scores.growth.score).toBeGreaterThan(0);
	const branson = list.markets.find((m) => m.id === 'branson-mo');
	expect(branson.scores.str.score).toBeGreaterThan(atlanta.scores.str.score + 3);
	expect(list.markets.find((m) => m.id === 'dalton-ga').parent).toBe('chattanooga-tn');

	const full = await (await request.get('/api/v1/research/markets/atlanta-ga')).json();
	expect(full.metrics.rental_vacancy_rate).toBeGreaterThan(0);
	expect(full.metrics.median_home_age).toBeGreaterThan(0);

	const boston = await (await request.get('/api/v1/research/markets/boston-ma')).json();
	expect(boston.scores.flip.score).toBeGreaterThan(7);
	expect(boston.scores.brrrr.score).toBeLessThanOrEqual(4);
	expect(boston.scores.brrrr.note).toContain('has to cash flow');

	const vegas = await (await request.get('/api/v1/research/markets/las-vegas-nv')).json();
	expect(vegas.scores.str.score).toBeLessThanOrEqual(6);
	expect(vegas.scores.str.note).toContain('limits short-term rentals');
	expect(vegas.str_rules.map((r) => r.level)).toEqual(['restricted', 'restricted']);
	expect(vegas.str_rules[0].source_url).toMatch(/^https:/);
	expect(vegas.neighborhoods.every((h) => !h.scores.str || h.scores.str.score <= 6)).toBe(true);
	const gulfport = await (await request.get('/api/v1/research/markets/gulfport-ms')).json();
	expect(gulfport.scores.str.note).toBeUndefined();

	expect(full.metrics.rent_growth_1y).toBeDefined();
	expect(full.metrics.days_on_market).toBeGreaterThan(0);
	expect(full.industries[0].share).toBeGreaterThan(5);
	expect(full.neighborhoods.length).toBeGreaterThan(50);
	expect(list.markets.find((m) => m.id === 'atlanta-ga').neighborhoods).toBeUndefined();

	const zip = await request.get('/api/v1/research/markets/atlanta-ga/neighborhoods/30307');
	expect(zip.status()).toBe(200);
	expect((await zip.json()).metrics.median_rent).toBeGreaterThan(0);

	expect((await request.get('/api/v1/research/markets/not-a-place-zz')).status()).toBe(404);

	const free = { headers: { 'x-preview-tier': 'free' } };
	const preview = await (await request.get('/api/v1/research/markets/atlanta-ga', free)).json();
	expect(preview.preview).toBe(true);
	expect(preview.scores.cashflow.score).toBeGreaterThan(0);
	expect(preview.metrics.multifamily_share).toBeUndefined();
	expect(preview.neighborhoods).toBeUndefined();
	expect(
		(await request.get('/api/v1/research/markets/atlanta-ga/neighborhoods/30307', free)).status()
	).toBe(402);

	const found = await (await request.get('/api/v1/research/search?q=decatur')).json();
	expect(found.results.some((r) => r.kind === 'market' && r.id === 'decatur-al')).toBe(true);
	expect(found.results.some((r) => r.kind === 'zip' && r.id === '30030')).toBe(true);
	expect(
		(await request.get('/api/v1/research/markets/atlanta-ga/neighborhoods/midtown')).status()
	).toBe(404);
});

test('Market research walks from a metro to a secondary market and a neighborhood', async ({
	page
}) => {
	await visitAsMember(page);
	const metrics = (over = {}) => ({
		job_growth_1y: 2.4,
		population_growth_1y: 1.5,
		rent_growth_1y: 3.2,
		rent_forecast_1y: 2.1,
		price_to_rent: 14.2,
		rental_vacancy_rate: 5.5,
		median_price: 300000,
		median_rent: 1760,
		median_home_age: 34,
		rental_dom: 18,
		rental_dom_12m_ago: 25,
		rental_listings: 900,
		rental_listings_12m_ago: 1100,
		rentals_leased_30d: 1000,
		asking_rent: 1800,
		asking_rent_12m_ago: 1740,
		...over
	});
	const markets = [
		{
			id: 'big-city-zz',
			name: 'Big City',
			state: 'ZZ',
			tier: 'primary',
			parent: null,
			metrics: metrics()
		},
		{
			id: 'mid-town-zz',
			name: 'Mid Town',
			state: 'ZZ',
			tier: 'secondary',
			parent: 'big-city-zz',
			metrics: metrics({ job_growth_1y: 1 })
		}
	];
	const sources = [{ name: 'Test source', url: '' }];
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({ json: { viewer: { tier: 'plus' }, as_of: '2026-10', sources, markets } })
	);
	await page.route('**/api/v1/research/markets/big-city-zz', (route) =>
		route.fulfill({
			json: {
				...markets[0],
				as_of: '2026-10',
				sources,
				industries: [{ name: 'Health care', share: 18 }],
				employers: [{ name: 'City hospital', jobs: 12000 }],
				neighborhoods: [
					{ id: 'old-town', name: 'Old Town', metrics: metrics({ median_home_age: 71 }) }
				]
			}
		})
	);
	await page.route('**/api/v1/research/markets/big-city-zz/neighborhoods/old-town', (route) =>
		route.fulfill({
			json: {
				id: 'old-town',
				name: 'Old Town',
				market: { id: 'big-city-zz', name: 'Big City', state: 'ZZ' },
				metrics: metrics({ median_home_age: 71 }),
				sources,
				as_of: '2026-10'
			}
		})
	);

	await open(page, '/learn/markets');
	await expect(page).toHaveURL(/\/map\/markets$/);
	await expect(page.getByRole('meter', { name: 'Big City, ZZ cash flow score' })).toBeVisible();
	await expect(page.getByRole('meter', { name: 'Big City, ZZ growth score' })).toBeVisible();
	await expect(page.getByText('1 smaller market nearby')).toBeVisible();

	await page.getByRole('link', { name: 'Big City, ZZ' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Big City, ZZ' })).toBeVisible();
	await expect(
		page.getByText(
			'Rents are up 3.2% over the last year, and expected to rise 2.1% in the next 12 months.'
		)
	).toBeVisible();
	await expect(page.getByText('Price-to-rent ratio')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Rental demand' })).toBeVisible();
	await expect(page.getByRole('paragraph').filter({ hasText: /^Tightening$/ })).toBeVisible();
	await expect(
		page.getByText('Rentals lease in about 18 days, 7 days faster than a year ago.')
	).toBeVisible();
	await expect(page.getByText(/^0\.9 months of rentals on the market/)).toBeVisible();
	await expect(page.getByText('18% of workers')).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Markets near Big City' })).toBeVisible();
	await expect(page.getByText('Within 120 miles of Big City, closest first.')).toBeVisible();
	await expect(page.getByText(/Sources · 1.*Data as of Oct 2026/)).toBeVisible();

	await page.getByRole('link', { name: /Old Town/ }).click();
	await expect(page).toHaveURL(/\/map\/markets\/big-city-zz\/old-town$/);
	await expect(page.getByText('71 years')).toBeVisible();
	await expect(page.getByText('Sample data, not real')).toHaveCount(0);
});

test('Compare markets puts picks side by side and marks the best number', async ({ page }) => {
	await visitAsMember(page);
	const markets = [
		{
			id: 'aa-zz',
			name: 'Aa',
			state: 'ZZ',
			tier: 'primary',
			parent: null,
			metrics: { job_growth_1y: 2.5, price_to_rent: 18 }
		},
		{
			id: 'bb-zz',
			name: 'Bb',
			state: 'ZZ',
			tier: 'secondary',
			parent: 'aa-zz',
			metrics: { job_growth_1y: 1.1, price_to_rent: 12 }
		}
	];
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({ json: { viewer: { tier: 'plus' }, as_of: '2026-10', sources: [], markets } })
	);
	await page.addInitScript(() => {
		const d = new Date();
		const month = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
		localStorage.setItem(`rt-meter:${month}:market`, JSON.stringify(['aa-zz', 'bb-zz']));
	});
	await open(page, '/map/markets');
	await page.getByRole('link', { name: 'Compare markets' }).click();
	await page.getByRole('button', { name: /Market 1/ }).click();
	await page.getByRole('option', { name: /^Aa, ZZ/ }).click();
	await expect(page).toHaveURL(/compare\?ids=aa-zz$/);
	await page.getByRole('button', { name: /Market 2/ }).click();
	await page.getByRole('option', { name: /^Bb, ZZ/ }).click();
	await expect(page).toHaveURL(/compare\?ids=aa-zz,bb-zz$/);

	const jobs = page.getByRole('row', { name: /Job growth/ });
	await expect(jobs.getByRole('cell').nth(0)).toContainText('+2.5%Best');
	await expect(jobs.getByRole('cell').nth(1)).not.toContainText('Best');
	const ptr = page.getByRole('row', { name: /Price-to-rent/ });
	await expect(ptr.getByRole('cell').nth(1)).toContainText('12.0Best');
});

test('Free members see the top of a market; neighborhoods and Compare are for Plus', async ({
	page
}) => {
	await visitAsMember(page);
	const market = {
		id: 'aa-zz',
		name: 'AA',
		state: 'ZZ',
		tier: 'primary',
		parent: null,
		metrics: { population: 900000, median_price: 250000, median_rent: 1500, price_to_rent: 13.9 }
	};
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({ json: { viewer: { tier: 'free' }, sources: [], markets: [market] } })
	);
	await page.route('**/api/v1/research/markets/aa-zz', (route) =>
		route.fulfill({
			json: { ...market, viewer: { tier: 'free' }, preview: true, hood_count: 12, sources: [] }
		})
	);
	await open(page, '/map/markets/aa-zz');
	await expect(page.getByRole('meter', { name: 'AA, ZZ cash flow score' })).toBeVisible();
	await expect(page.getByText('Price-to-rent ratio')).toBeVisible();
	await expect(page.getByText('See all of AA with RealTalk Plus')).toBeVisible();
	await expect(page.getByText(/all 12 zip-code neighborhoods/)).toBeVisible();
	await expect(page.getByRole('heading', { name: /Neighborhoods in AA/ })).toHaveCount(0);

	await open(page, '/map/markets/compare?ids=aa-zz');
	await expect(page.getByText('Compare markets with RealTalk Plus')).toBeVisible();
});

test('Find your market asks first beside the globe, then ranks markets and offers a lender and an agent', async ({
	page
}) => {
	await visitAsMember(page);
	const at = (id, name, state, lat, lon, price, ptr, growth) => ({
		id,
		name,
		state,
		tier: 'primary',
		parent: null,
		lat,
		lon,
		metrics: { population: 600000, median_price: price, price_to_rent: ptr },
		scores: {
			cashflow: { score: (30 - ptr) / 2, label: '', factors: [] },
			growth: { score: growth, label: '', factors: [] },
			safety: null
		}
	});
	const markets = [
		at('cheap-zz', 'Cheap', 'ZZ', 33, -84, 180000, 10, 5),
		at('pricey-zz', 'Pricey', 'ZZ', 34, -84, 900000, 25, 9),
		at('mid-zz', 'Mid', 'ZZ', 35, -84, 300000, 16, 7)
	];
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({ json: { viewer: { tier: 'free' }, sources: [], markets } })
	);
	await open(page, '/map/markets');
	await expect(
		page.getByRole('heading', {
			name: 'Can we ask you a few quick questions to help determine what you’re looking for?'
		})
	).toBeVisible();
	await page.getByRole('button', { name: 'Yes, let’s go' }).click();
	await page.getByRole('radio', { name: /\$200,000 to \$350,000/ }).click();
	await page.getByRole('radio', { name: /Not yet/ }).click();
	await page.getByRole('radio', { name: /Cash flow/ }).click();
	await expect(page.getByRole('heading', { name: 'Where do you live now?' })).toBeVisible();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('radio', { name: /Anywhere in the U.S./ }).click();
	await page.getByRole('radio', { name: /^Some/ }).click();
	await page.getByRole('radio', { name: /No preference/ }).click();

	await expect(page.getByRole('heading', { name: /markets? fits? you/ })).toBeVisible();
	const best = page.getByRole('list', { name: 'Best fits' });
	await expect(best.getByText('Cheap, ZZ')).toBeVisible();
	await expect(best.getByText('Pricey, ZZ')).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Get pre-approved' })).toHaveAttribute(
		'href',
		/^mailto:Intake@TheOneBrokerage\.com/
	);
	await expect(page.getByRole('link', { name: 'Find an investor-friendly agent' })).toBeVisible();
	await expect(
		page.getByText('Tap a market on the map and save it to build a shortlist.')
	).toBeVisible();
});

for (const width of [390, 1440]) {
	test(`the ticker leads with the free notice and stays closed at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/learn');
		const ticker = page.getByRole('region', { name: 'RealTalk ticker' });
		const notice = ticker.getByRole('link', { name: /Every feature is free while we test/ });
		await expect(notice).toBeVisible();
		await expect(notice).toHaveAttribute('href', /^\/feedback/);
		await expect(page.getByRole('button', { name: 'Close banner' })).toHaveCount(0);
		await ticker.getByRole('button', { name: 'Close the ticker' }).click();
		await expect(ticker).toHaveCount(0);
		await page.reload();
		await expect(page.locator('.rt-masthead').filter({ visible: true })).toBeVisible();
		await expect(ticker).toHaveCount(0);
	});
}

test('home offers starting points to a first-time visitor', async ({ page }) => {
	await open(page, '/');
	const start = page.getByRole('region', { name: 'Start here' });
	await expect(start.getByRole('link', { name: /Get started/ })).toHaveAttribute('href', '/start');
});

const scrollFeedsUntilShown = (feeds, card) =>
	expect
		.poll(async () => {
			await feeds.evaluate((root) => {
				for (const el of root.querySelectorAll('[data-feeds-inside]'))
					el.scrollTop = el.scrollHeight;
			});
			return card.count();
		})
		.toBeGreaterThan(0);

test('a returning visitor gets no Jump back in strip on the feed', async ({ page }) => {
	await open(page, '/learn');
	await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
	await open(page, '/analyze');
	await open(page, '/');
	await expect(page.getByRole('heading', { level: 1 }).first()).toBeAttached();
	await expect(page.getByText('Jump back in')).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Start here' })).toHaveCount(0);
});

test('home feeds mix stories, new members and posts from David', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const iso = (hoursAgo) => new Date(Date.now() - hoursAgo * 3600000).toISOString();
	const json = (body) => (route) => route.fulfill({ json: body });
	await page.route('**/api/v1/posts**', json({ posts: [] }));
	await page.route(
		'**/api/v1/articles**',
		json({
			articles: [
				{
					id: '00000001-0000-4000-8000-000000000000',
					headline: 'Builders slow down this fall',
					dek: 'Starts fell.',
					topic_label: 'Market',
					author: 'Staff',
					time: 'Today',
					date: iso(2),
					body: []
				}
			]
		})
	);
	await page.route(
		'**/api/v1/members/recent**',
		json({
			members: [{ handle: 'newbie_nate', role: 'new', location: 'Tulsa, OK', joined_at: iso(1) }]
		})
	);
	await page.route(
		'**/api/v1/feed/x-posts',
		json({
			posts: [
				{
					id: 'x1',
					text: 'Buy the worst house on the best street.',
					url: 'https://x.com/davidgreene24/status/1',
					created_at: iso(3)
				}
			]
		})
	);
	await open(page, '/');
	const feeds = page.locator('.feed__columns');
	await expect(feeds.getByText('Builders slow down this fall')).toBeVisible();
	await scrollFeedsUntilShown(feeds, feeds.getByRole('region', { name: 'New members' }));
	await expect(feeds.getByRole('region', { name: 'New members' })).toContainText('@newbie_nate');
	await expect(feeds.getByRole('region', { name: 'New members' })).toContainText(
		'New to investing · Tulsa, OK'
	);
	await scrollFeedsUntilShown(feeds, feeds.getByText('Buy the worst house on the best street.'));
	await expect(feeds.getByRole('link', { name: 'View on X' })).toHaveAttribute(
		'href',
		'https://x.com/davidgreene24/status/1'
	);
});

test('home feeds: breaking bar, Trending now, Behind the Shine, market reports, member wins and the quiz', async ({
	page
}) => {
	const now = Date.now();
	const iso = (hoursAgo) => new Date(now - hoursAgo * 3600000).toISOString();
	const inDays = (days) => new Date(now + days * 86400000).toISOString();
	const json = (body) => (route) => route.fulfill({ json: body });
	await page.route(
		'**/api/v1/feed/breaking',
		json({ breaking: { id: 'b1', headline: 'Fed cuts rates', href: '/rates', time: 'Now' } })
	);
	await page.route(
		'**/api/v1/feed/trending',
		json({
			trending: {
				id: 't1',
				headline: 'Insurance costs jump in Florida',
				happening: 'Premiums rose again.',
				why_it_matters: 'It eats cash flow.',
				what_to_do: 'Rerun your numbers.',
				tool: { label: 'Run the numbers', href: '/analyze/cash-flow' },
				also_trending: [{ headline: 'Rents cool in Austin', href: '/topics/market' }],
				sources: 'State insurance office',
				updated_at: iso(1)
			}
		})
	);
	await page.route(
		'**/api/v1/textletter/issues/latest',
		json({
			issue: {
				id: 'i5',
				number: 5,
				sent_at: iso(2),
				bullets: ['A duplex that pays David', 'Rates this week'],
				url: '/behind-the-shine'
			}
		})
	);
	await page.route(
		'**/api/v1/feed/calendar',
		json({
			events: [
				{
					id: 'fed',
					name: 'Fed decision',
					date: inDays(3),
					impact: 'high',
					question: 'Will rates move on Wednesday?'
				},
				{ id: 'cpi', name: 'Inflation report', date: inDays(6), question: 'Is inflation cooling?' }
			]
		})
	);
	await page.route(
		'**/api/v1/feed/quiz',
		json({
			quiz: {
				id: 'q1',
				question: 'What does DSCR compare?',
				options: [
					{ id: 'a', label: 'Rent to debt payments' },
					{ id: 'b', label: 'Price to rent' }
				],
				answer: 'a',
				explanation: 'Lenders want rent to cover the loan.'
			}
		})
	);
	await page.route(
		'**/api/v1/member-wins',
		json({
			wins: [
				{
					id: 'w1',
					first_name: 'Johnny',
					city: 'Boise, ID',
					strategy: 'House hack',
					sentence: 'Johnny bought this house hack and lives for $300 a month.',
					handle: 'johnny_h',
					learn: { label: 'Learn about the Sneaky Rental', href: '/analyze/build-a-portfolio' },
					approved_at: iso(5)
				}
			]
		})
	);
	await page.route(
		'**/api/v1/better-guests/properties',
		json({
			property_of_the_week: {
				id: 'bg1',
				name: 'Moonlight Ridge',
				town: 'Gatlinburg, TN',
				facts: ['Sleeps 10', 'Hot tub'],
				url: 'https://www.better-guests.com/p/bg1',
				listed_at: iso(30)
			},
			new_properties: []
		})
	);

	await page.setViewportSize({ width: 1440, height: 900 });
	await page.route('**/api/v1/posts**', json({ posts: [] }));
	await open(page, '/');
	await expect(page.getByText('Fed cuts rates')).toBeVisible();

	const feeds = page.locator('.feed__columns');
	const scrollColumnsUntilShown = (card) => scrollFeedsUntilShown(feeds, card);
	await scrollColumnsUntilShown(feeds.getByRole('article', { name: 'Trending now' }));
	await expect(feeds.getByRole('article', { name: 'Trending now' })).toContainText(
		'Insurance costs jump in Florida'
	);
	const issue = feeds.getByRole('article', { name: 'Behind the Shine' });
	await scrollColumnsUntilShown(issue);
	await expect(issue).toContainText('A duplex that pays David');
	await expect(issue.getByRole('link', { name: 'Read the issue' })).toHaveAttribute(
		'href',
		'/behind-the-shine'
	);
	const reports = feeds.getByRole('region', { name: 'Market update' });
	await scrollColumnsUntilShown(reports);
	await expect(reports).toContainText('Will rates move on Wednesday?');
	await expect(reports).toContainText('High impact');
	await scrollColumnsUntilShown(feeds.getByText('Moonlight Ridge · Gatlinburg, TN'));
	await expect(feeds.getByText('Moonlight Ridge · Gatlinburg, TN')).toBeVisible();
	await expect(page.getByText(/a David Greene company/i)).toHaveCount(0);
	await scrollColumnsUntilShown(feeds.getByRole('link', { name: 'Meet Johnny' }));
	await expect(feeds.getByRole('link', { name: 'Meet Johnny' })).toHaveAttribute(
		'href',
		'/profile/johnny_h'
	);

	const quiz = feeds.getByRole('region', { name: 'Quick quiz' });
	await scrollColumnsUntilShown(quiz);
	await quiz.getByRole('button', { name: 'Rent to debt payments' }).click();
	await expect(quiz.getByText('Right!')).toBeVisible();

	await page.getByRole('button', { name: /dismiss/i }).click();
	await expect(page.getByText('Fed cuts rates')).toHaveCount(0);
});

test('the Saved page lists kept stories and can remove them', async ({ page }) => {
	await page.addInitScript(() => {
		if (localStorage.getItem('rt-saved')) return;
		localStorage.setItem(
			'rt-saved',
			JSON.stringify([
				{
					id: 'article:1',
					title: 'Builders slow down this fall',
					href: '/news/1',
					savedAt: Date.now()
				}
			])
		);
	});
	await open(page, '/saved');
	await expect(page.getByRole('link', { name: /Builders slow down this fall/ })).toBeVisible();
	await page.getByRole('button', { name: 'Remove “Builders slow down this fall”' }).click();
	await expect(page.getByText('Nothing saved yet')).toBeVisible();
});

test('bookmarking a news story puts it on the Saved page', async ({ page }) => {
	const article = {
		id: '00000001-0000-4000-8000-000000000000',
		slug: 'builders-slow-down-00000001-0000-4000-8000-000000000000',
		headline: 'Builders slow down this fall',
		dek: 'Starts fell.',
		topic_label: 'Market',
		author: 'Staff',
		time: 'Today',
		date: new Date().toISOString(),
		body: [{ parts: [{ text: 'Builders started fewer homes.' }] }]
	};
	await page.route('**/api/v1/articles**', (route) =>
		route.fulfill({ json: { articles: [article] } })
	);
	await page.route('**/api/v1/articles/*', (route) => route.fulfill({ json: { article } }));
	await open(page, `/news/${article.slug}`);
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await page.getByRole('button', { name: 'See saved' }).click();
	await expect(page).toHaveURL(/\/saved$/);
	await expect(
		page.getByRole('main').getByRole('link', { name: /Builders slow down this fall/ })
	).toBeVisible();
});
