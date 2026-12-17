import { expect, test } from '@playwright/test';

const figure = (id, value) => ({
	id,
	value,
	change_1y: 1,
	as_of: '2026-11',
	line: { months: ['2026-10', '2026-11'], values: [value, value] },
	source: { name: 'Test source', url: 'https://example.com' }
});

const market = (id, name) => ({
	id,
	name,
	figures: [
		figure('price', 400000),
		figure('rent', 1700),
		figure('dom', 60),
		figure('supply', 5000)
	]
});

const MARKETS = {
	'phoenix-az': market('phoenix-az', 'Phoenix'),
	'tampa-fl': market('tampa-fl', 'Tampa')
};

const gate = () => {
	let open;
	const opened = new Promise((resolve) => (open = resolve));
	return { open, opened };
};

async function signInMember(page, { savedCities = [] } = {}) {
	const member = gate();
	const nearMe = gate();
	await page.addInitScript((cities) => {
		const user = { id: 'user_test' };
		const session = {
			id: 'sess_test',
			status: 'active',
			user,
			getToken: async () => 'test-token'
		};
		window.Clerk = {
			status: 'ready',
			loaded: true,
			session,
			user,
			load: () => Promise.resolve(),
			addListener: (listener) => listener({ client: {}, session, user, organization: null })
		};
		if (cities.length) localStorage.setItem('rt-member-cities', JSON.stringify(cities));
	}, savedCities);
	await page.route('**/api/v1/**', (route) => route.fulfill({ status: 404, json: {} }));
	await page.route('**/api/v1/me/member', async (route) => {
		await member.opened;
		await route.fulfill({
			json: { role: 'investor', strategies: [], market_ids: ['tampa-fl'] }
		});
	});
	await page.route('**/api/v1/research/near-me*', async (route) => {
		await nearMe.opened;
		await route.fulfill({ json: { market: { id: 'phoenix-az' }, via: 'ip' } });
	});
	await page.route('**/api/v1/research/snapshot*', (route) => {
		const ids = new URL(route.request().url()).searchParams.get('ids').split(',');
		return route.fulfill({ json: { markets: ids.map((id) => MARKETS[id]) } });
	});
	return { member, nearMe };
}

const heading = (page, name) => page.getByRole('heading', { name: `Your market · ${name}` });

test('the feed switches to the account cities when they arrive after it opened', async ({
	page
}) => {
	const { member } = await signInMember(page, { savedCities: ['phoenix-az'] });
	await page.goto('/');
	await expect(heading(page, 'Phoenix')).toBeVisible();
	member.open();
	await expect(heading(page, 'Tampa')).toBeVisible();
});

test('a slow location guess does not replace the account cities', async ({ page }) => {
	const { member, nearMe } = await signInMember(page);
	await page.goto('/');
	member.open();
	await expect(heading(page, 'Tampa')).toBeVisible();
	const guessed = page.waitForResponse('**/api/v1/research/near-me*');
	nearMe.open();
	await (await guessed).finished();
	await page.waitForTimeout(500);
	await expect(heading(page, 'Tampa')).toBeVisible();
});
