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

test('Learn tab opens Construction and its topics', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Learn', exact: true }).first().click();
	await expect(page).toHaveURL(/\/learn$/);
	await page.getByRole('link', { name: /Construction/ }).click();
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
		await expect(page.getByRole('link', { name: new RegExp(`^${name}`) })).toBeVisible();
	}
	await page.getByRole('link', { name: /^Plumbing/ }).click();
	await expect(page).toHaveURL(/\/learn\/construction\/plumbing$/);
	await expect(page.getByRole('heading', { name: 'Common repairs' })).toBeVisible();
	await expect(page.getByText('Fix a running toilet')).toBeVisible();
	await page.getByRole('link', { name: 'Electrical →' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'Electrical' })).toBeVisible();

	const missing = await page.goto('/learn/construction/not-a-topic');
	expect(missing?.status()).toBe(404);
});

test('Learn › Markets says coming soon when the data can’t load', async ({ page }) => {
	await page.route('**/api/v1/research/**', (route) => route.fulfill({ status: 502, body: '' }));
	await page.goto('/learn/markets');
	await expect(page.getByText('Market research is coming soon')).toBeVisible();
});

test('Market research API serves Census data, with full numbers only per market', async ({
	request
}) => {
	const list = await (await request.get('/api/v1/research/markets')).json();
	expect(list.markets.filter((m) => m.tier === 'primary').length).toBeGreaterThanOrEqual(100);
	expect(list.sources[0].name).toContain('Census');
	const atlanta = list.markets.find((m) => m.id === 'atlanta-ga');
	expect(atlanta.metrics.population).toBeGreaterThan(5_000_000);
	expect(atlanta.metrics.rental_vacancy_rate).toBeUndefined();
	expect(atlanta.scores.cashflow.score).toBeGreaterThan(0);
	expect(atlanta.scores.growth.score).toBeGreaterThan(0);
	// Short-term rental: a vacation market beats a big city.
	const branson = list.markets.find((m) => m.id === 'branson-mo');
	expect(branson.scores.str.score).toBeGreaterThan(atlanta.scores.str.score + 3);
	expect(list.markets.find((m) => m.id === 'dalton-ga').parent).toBe('chattanooga-tn');

	const full = await (await request.get('/api/v1/research/markets/atlanta-ga')).json();
	expect(full.metrics.rental_vacancy_rate).toBeGreaterThan(0);
	expect(full.metrics.median_home_age).toBeGreaterThan(0);

	// BRRRR has to cash flow when it's done: Boston flips well but rentals don't cash flow there.
	const boston = await (await request.get('/api/v1/research/markets/boston-ma')).json();
	expect(boston.scores.flip.score).toBeGreaterThan(7);
	expect(boston.scores.brrrr.score).toBeLessThanOrEqual(4);
	expect(boston.scores.brrrr.note).toContain('has to cash flow');

	// Short-term rental rules only lower the score: Las Vegas limits them in city and county.
	const vegas = await (await request.get('/api/v1/research/markets/las-vegas-nv')).json();
	expect(vegas.scores.str.score).toBeLessThanOrEqual(6);
	expect(vegas.scores.str.note).toContain('limits short-term rentals');
	expect(vegas.str_rules.map((r) => r.level)).toEqual(['restricted', 'restricted']);
	expect(vegas.str_rules[0].source_url).toMatch(/^https:/);
	// Its neighborhoods follow the market's rules.
	expect(vegas.neighborhoods.every((h) => !h.scores.str || h.scores.str.score <= 6)).toBe(true);
	// Open markets keep their demand score, with no note.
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

test('Learn › Markets walks from a metro to a secondary market and a neighborhood', async ({
	page
}) => {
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

	await page.goto('/learn');
	await page.getByRole('link', { name: /Markets/ }).click();
	await expect(page).toHaveURL(/\/learn\/markets$/);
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
	await expect(
		page.getByRole('heading', { name: 'Secondary markets near Big City' })
	).toBeVisible();
	await expect(page.getByText('Sources: Test source · Data as of Oct 2026')).toBeVisible();

	await page.getByRole('link', { name: /Old Town/ }).click();
	await expect(page).toHaveURL(/\/learn\/markets\/big-city-zz\/old-town$/);
	await expect(page.getByText('71 years')).toBeVisible();
	await expect(page.getByText('Sample data, not real')).toHaveCount(0);
});

test('Compare markets puts picks side by side and marks the best number', async ({ page }) => {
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
	// Both markets already opened this month, so the free-use meter lets them through.
	await page.addInitScript(() => {
		const d = new Date();
		const month = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
		localStorage.setItem(`rt-meter:${month}:market`, JSON.stringify(['aa-zz', 'bb-zz']));
	});
	await page.goto('/learn/markets');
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
	await page.goto('/learn/markets/aa-zz');
	await expect(page.getByRole('meter', { name: 'AA, ZZ cash flow score' })).toBeVisible();
	await expect(page.getByText('Price-to-rent ratio')).toBeVisible();
	await expect(page.getByText('See all of AA with RealTalk Plus')).toBeVisible();
	await expect(page.getByText(/all 12 zip-code neighborhoods/)).toBeVisible();
	await expect(page.getByRole('heading', { name: /Neighborhoods in AA/ })).toHaveCount(0);

	await page.goto('/learn/markets/compare?ids=aa-zz');
	await expect(page.getByText('Compare markets with RealTalk Plus')).toBeVisible();
});

test('Find your market asks first beside the globe, then ranks markets and offers a lender and an agent', async ({
	page
}) => {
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
	await page.goto('/learn/markets');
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

	// The questions live beside the globe now; the last answer shows the matches.
	await expect(page.getByRole('heading', { name: /markets? fits? you/ })).toBeVisible();
	const best = page.getByRole('list', { name: 'Best fits' });
	await expect(best.getByText('Cheap, ZZ')).toBeVisible();
	// Over budget, so not a match.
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

test('Beta: the bar says everything is free and links to the beta page and feedback', async ({
	page
}) => {
	await page.goto('/learn');
	const bar = page.getByRole('note').filter({ hasText: 'Every feature is free while we test.' });
	await expect(bar).toBeVisible();
	await expect(bar.getByRole('link', { name: 'Send feedback' })).toHaveAttribute(
		'href',
		/^mailto:.*subject=RealTalk%20beta%20feedback/
	);
	await bar.getByRole('link', { name: 'About the beta' }).click();
	await expect(page.getByRole('heading', { level: 1, name: 'About the beta' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Markets' })).toHaveAttribute(
		'href',
		'/learn/markets'
	);
});

test('home shows nothing personal to a first-time visitor', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Today' })).toBeAttached();
	await expect(page.getByRole('heading', { name: 'For you' })).toHaveCount(0);
});

test('home For you band: since your last visit and your saved markets', async ({ page }) => {
	await page.addInitScript(() => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		localStorage.setItem('rt-market-shortlist', JSON.stringify(['big-city-zz']));
		localStorage.setItem(
			'rt-home-visit',
			JSON.stringify({ seen: Date.now() - 3 * 86400000, prev: null, equity: null })
		);
	});
	const fresh = new Date(Date.now() - 3600000).toISOString();
	const old = new Date(Date.now() - 10 * 86400000).toISOString();
	await page.route('**/api/v1/podcasts/all/episodes**', (route) =>
		route.fulfill({
			json: {
				episodes: [
					{ id: 'ep-new', show: 'Mortgage Monday', title: 'Rates and you', published_at: fresh },
					{ id: 'ep-old', show: 'Finance Friday', title: 'Old news', published_at: old }
				]
			}
		})
	);
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({
			json: {
				viewer: { tier: 'plus' },
				as_of: '2026-10',
				sources: [],
				markets: [
					{
						id: 'big-city-zz',
						name: 'Big City',
						state: 'ZZ',
						tier: 'primary',
						parent: null,
						metrics: { median_price: 300000, median_rent: 2000 }
					}
				]
			}
		})
	);
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'For you' })).toBeVisible();
	await expect(page.getByRole('heading', { name: 'Since your last visit' })).toBeVisible();
	await expect(page.getByText('New episode of Mortgage Monday: Rates and you')).toBeVisible();
	const band = page.locator('[aria-labelledby="foryou-title"]');
	await expect(band.getByText('Old news')).toHaveCount(0);
	await expect(band.getByRole('link', { name: 'Big City, ZZ' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Run a deal here' })).toHaveAttribute(
		'href',
		'/analyze/cash-flow?price=300000&rent=2000'
	);
	// A reload in the same visit keeps the list instead of emptying it.
	await page.reload();
	await expect(page.getByText('New episode of Mortgage Monday: Rates and you')).toBeVisible();
});

test('home Feed mixes stories, market updates and new members, ranked for you', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem('rt-market-shortlist', JSON.stringify(['big-city-zz']));
		localStorage.setItem(
			'rt-member',
			JSON.stringify({ role: 'investor', strategies: ['short-term'] })
		);
	});
	const now = Date.now();
	const iso = (hoursAgo) => new Date(now - hoursAgo * 3600000).toISOString();
	const article = (id, headline, hoursAgo) => ({
		id: `0000000${id}-0000-4000-8000-000000000000`,
		headline,
		dek: 'A dek.',
		topic_label: 'Market',
		author: 'Staff',
		time: 'Today',
		date: iso(hoursAgo),
		body: []
	});
	await page.route('**/api/v1/articles', (route) =>
		route.fulfill({
			json: {
				articles: [
					article(1, 'Lead story stays up top', 1),
					article(2, 'Short-term rental permits loosen in three cities', 30),
					article(3, 'Builders slow down this fall', 2)
				]
			}
		})
	);
	await page.route('**/api/v1/members/recent**', (route) =>
		route.fulfill({
			json: {
				members: [
					{ handle: 'newbie_nate', role: 'new', location: 'Tulsa, OK', joined_at: iso(0.5) }
				]
			}
		})
	);
	await page.route('**/api/v1/research/markets', (route) =>
		route.fulfill({
			json: {
				viewer: { tier: 'plus' },
				as_of: '2026-10',
				sources: [],
				markets: [
					{
						id: 'big-city-zz',
						name: 'Big City',
						state: 'ZZ',
						tier: 'primary',
						parent: null,
						metrics: { population: 2000000, job_growth_1y: 3.2, median_rent: 2000 }
					}
				]
			}
		})
	);
	await page.route('**/api/v1/research/markets/big-city-zz', (route) =>
		route.fulfill({ status: 404, json: {} })
	);
	await page.goto('/');
	const feed = page.getByRole('region', { name: 'Feed', exact: true });
	await expect(feed.getByRole('heading', { name: 'Feed' })).toBeVisible();
	await expect(feed.getByText('Jobs in Big City, ZZ are up 3.2% over the year')).toBeVisible();
	await expect(feed.getByText('You saved Big City, ZZ')).toBeVisible();
	await expect(feed.getByRole('link', { name: '@newbie_nate' })).toBeVisible();
	await expect(feed.getByText('New to investing · Tulsa, OK')).toBeVisible();
	await expect(feed.getByText('You’re into short-term rentals')).toBeVisible();

	// For you: the story matching the reader's strategy leads (Master Spec weights: a profile
	// answer is 10 for both it and the saved market, and the story is fresher). Latest: newest
	// first, so the new member leads.
	const first = feed.locator('.feed__item').first();
	const firstKind = () => first.getAttribute('data-kind');
	await expect(first).toContainText('Short-term rental permits loosen in three cities');
	await feed.getByRole('button', { name: 'Latest' }).click();
	expect(await firstKind()).toBe('members');
});

test('home Feed: breaking bar, Trending now, Behind the Shine, quiz, Saved and Show less', async ({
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
	await page.route(
		'**/api/v1/coast-to-coast/property-of-the-week',
		json({
			property: {
				id: 'c2c1',
				name: 'The Pine Cabin',
				town: 'Big Bear, CA',
				special: '15% off weeknights.',
				url: 'https://coasttocoastgetaways.com/stays/pine-cabin'
			}
		})
	);
	await page.route(
		'**/api/v1/articles',
		json({
			articles: [
				{
					id: '00000009-0000-4000-8000-000000000000',
					headline: 'Builders slow down this fall',
					dek: 'Starts fell.',
					topic_label: 'Market',
					time: 'Today',
					date: iso(3),
					body: []
				}
			]
		})
	);

	await page.goto('/');
	await expect(page.getByText('Fed cuts rates')).toBeVisible();

	const feed = page.getByRole('region', { name: 'Feed', exact: true });
	const items = feed.locator('.feed__item');
	await expect(items.nth(0)).toHaveAttribute('data-kind', 'trending');
	await expect(feed.getByText('Insurance costs jump in Florida')).toBeVisible();
	await expect(items.nth(1)).toHaveAttribute('data-kind', 'bts');
	await expect(feed.getByText('A duplex that pays David')).toBeVisible();
	await expect(feed.getByRole('link', { name: 'Read the issue' })).toHaveAttribute(
		'href',
		'/behind-the-shine'
	);

	// David's companies sit in fixed places, one tile at a time, with their ownership notes.
	await expect(
		feed.getByText('A David Greene company. The One Brokerage · NMLS #2142653')
	).toBeVisible();
	const companyTiles = feed.getByRole('region', { name: 'From David’s companies' });
	for (const tile of await companyTiles.all()) await expect(tile.getByRole('link')).toHaveCount(1);

	await feed.getByRole('button', { name: 'Show more' }).click();
	await expect(feed.getByText('Will rates move on Wednesday?')).toBeVisible();
	await expect(feed.getByText('High impact')).toBeVisible();
	// Better-Guests is a David company: the property of the week has a fixed place and its note.
	const property = items.filter({ hasText: 'Moonlight Ridge · Gatlinburg, TN' });
	await expect(property).toBeVisible();
	await expect(property.getByText('A David Greene company.')).toBeVisible();
	await expect(property.getByText(/Why you’re seeing this/)).toHaveCount(0);
	// Angela's Coast to Coast pick is on the Wanna getaway? tile, further down.
	await feed.getByRole('button', { name: 'Show more' }).click();
	await expect(
		feed.getByRole('link', {
			name: /This week: The Pine Cabin in Big Bear, CA\. 15% off weeknights\./
		})
	).toHaveAttribute('href', 'https://coasttocoastgetaways.com/stays/pine-cabin');
	// No two company tiles (or a tile and the property of the week) sit side by side.
	const isCompany = await items.evaluateAll((els) =>
		els.map(
			(el) =>
				!!el.querySelector('[aria-label="From David’s companies"]') ||
				el.textContent.includes('Property of the week')
		)
	);
	expect(isCompany.filter(Boolean).length).toBeGreaterThan(3);
	expect(isCompany.some((c, i) => c && isCompany[i + 1])).toBe(false);
	await expect(feed.getByRole('link', { name: 'Meet Johnny' })).toHaveAttribute(
		'href',
		'/profile/johnny_h'
	);
	await expect(feed.getByText('Spartan League: Faith Support for Investors')).toBeVisible();

	// Quiz: picking an answer shows whether it was right.
	await feed.getByRole('button', { name: 'Rent to debt payments' }).click();
	await expect(feed.getByText('Right!')).toBeVisible();

	// A story is new until it has been on screen, and can be saved.
	const story = items.filter({ hasText: 'Builders slow down this fall' });
	await story.getByRole('button', { name: 'Save “Builders slow down this fall”' }).click();
	await expect(feed.getByRole('link', { name: 'Saved · 1' })).toBeVisible();

	// The breaking bar's x hides it.
	await page
		.getByRole('button', { name: /dismiss|close/i })
		.first()
		.click();
	await expect(page.getByText('Fed cuts rates')).toHaveCount(0);

	await page.goto('/saved');
	await expect(page.getByRole('link', { name: /Builders slow down this fall/ })).toBeVisible();
	await page.getByRole('button', { name: 'Remove “Builders slow down this fall”' }).click();
	await expect(page.getByText('Nothing saved yet')).toBeVisible();
});

test('home Feed: Show less like this hides the item and counts against its reason', async ({
	page
}) => {
	await page.addInitScript(() => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		localStorage.setItem(
			'rt-member',
			JSON.stringify({ role: 'investor', strategies: ['short-term'] })
		);
	});
	await page.route('**/api/v1/articles', (route) =>
		route.fulfill({
			json: {
				articles: [
					{
						id: '00000008-0000-4000-8000-000000000000',
						headline: 'Airbnb hosts face new permit rules',
						dek: 'Short-term rental permits tighten.',
						topic_label: 'Policy',
						time: 'Today',
						date: new Date().toISOString(),
						body: []
					}
				]
			}
		})
	);
	await page.goto('/');
	const feed = page.getByRole('region', { name: 'Feed', exact: true });
	const story = feed
		.locator('.feed__item')
		.filter({ hasText: 'Airbnb hosts face new permit rules' });
	await expect(
		story.getByText('Why you’re seeing this: You’re into short-term rentals')
	).toBeVisible();
	await story.getByRole('button', { name: 'Show less like this' }).click();
	await expect(story).toHaveCount(0);
	const events = await page.evaluate(
		() => JSON.parse(localStorage.getItem('rt-feed-interest')).events
	);
	expect(events).toContainEqual(expect.objectContaining({ tag: 'strategy:short-term', w: -10 }));
});
