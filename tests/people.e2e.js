import { expect, test } from '@playwright/test';
import { open, visitAsMember } from './support/visitor.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 },
	{ name: 'dark desktop', width: 1440, height: 900, theme: 'dark' }
];
const SHOTS = process.env.PEOPLE_SHOTS;

const person = (handle, display_name, role, market, followers, bio, is_following = false) => ({
	handle,
	display_name,
	role,
	market,
	followers,
	bio,
	is_following,
	avatar_url: ''
});
const PEOPLE = [
	person('dana_doors', 'Dana', '', '', 42, 'Owns twelve doors and shares every number.', true),
	person(
		'noor_phx',
		'Noor',
		'agent',
		'PHX',
		31,
		'Works with investors buying two to twenty units.'
	),
	person('cole_loans', 'Cole', 'lender', 'PHX', 18, 'DSCR and rehab loans for investors.'),
	person('ana_builds', 'Ana', 'contractor', 'PHX', 7, 'Kitchens, baths and whole-house rehabs.'),
	person('beth_keys', 'Beth', 'manager', 'AUS', 5, 'Looks after 80 rentals.')
];
const POSTS = ['noor_phx', 'noor_phx', 'beth_keys'].map((handle, i) => ({
	id: `p${i}`,
	handle,
	body: 'Hello',
	created_at: '2026-12-30T12:00:00Z'
}));

async function openPeople(page, size, path = '/people') {
	await page.setViewportSize(size);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.addInitScript((name) => localStorage.setItem('rt-theme', name), size.theme ?? 'light');
	await visitAsMember(page);
	await page.addInitScript(() =>
		localStorage.setItem(
			'rt_analyze_properties',
			JSON.stringify([{ address: '55 Pine St, Phoenix, AZ 85013', price: '280000', image: '' }])
		)
	);
	const follows = [];
	await page.route('**/api/v1/people?**', (route) =>
		route.fulfill({ json: { people: PEOPLE, has_more: false } })
	);
	await page.route('**/api/v1/posts?**', (route) => route.fulfill({ json: { posts: POSTS } }));
	await page.route('**/api/v1/research/near-me', (route) =>
		route.fulfill({ json: { place: { lat: 33.45, lon: -112.07 } } })
	);
	await page.route('**/api/v1/squad', (route) =>
		route.fulfill({ json: { members: [], sent: [], received: [], joined: [] } })
	);
	await page.route('**/api/v1/squad/me', (route) => route.fulfill({ json: { pro: null } }));
	await page.route('**/api/v1/profiles/*/follow', (route) => {
		follows.push([route.request().method(), route.request().url().split('/').at(-2)]);
		return route.fulfill({ json: { following: true, followers: 19 } });
	});
	await open(page, path);
	return follows;
}

for (const size of SIZES) {
	test(`People shows who to follow and who can help with a deal on a ${size.name}`, async ({
		page
	}) => {
		const follows = await openPeople(page, size);
		const main = page.getByRole('main');
		await expect(main.getByRole('heading', { name: 'People everywhere', level: 1 })).toBeVisible();
		const active = main.getByRole('region', { name: 'Most active' });
		await expect(active.getByText('Agent · 2 recent posts')).toBeVisible();
		const suggested = main.getByRole('region', { name: 'Suggested for you' });
		await expect(suggested.getByText('Phoenix · Needs an agent and 3 more')).toBeVisible();
		await expect(suggested.getByRole('article')).toHaveCount(3);
		const near = main.getByRole('complementary', { name: 'People near you' });
		await expect(near.getByRole('button', { name: 'Place: Phoenix, AZ' })).toBeVisible();
		await expect(near.getByText('Agent · Phoenix', { exact: true })).toBeVisible();
		await expect(near.getByText('Sample · Agent · Phoenix')).toBeVisible();
		if (size.width > 1200) {
			const list = await suggested.boundingBox();
			const rail = await near.boundingBox();
			expect(rail.x).toBeGreaterThanOrEqual(list.x + list.width);
		}
		if (SHOTS) await page.screenshot({ path: `${SHOTS}/people-${size.name}.png`, fullPage: true });

		await suggested.getByRole('button', { name: 'Follow Cole' }).click();
		await expect(suggested.getByRole('button', { name: 'Following Cole' })).toBeVisible();
		expect(follows).toEqual([['PUT', 'cole_loans']]);

		const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(wide).toBeLessThanOrEqual(0);
	});
}

test('the lists, search and place narrow who shows', async ({ page }) => {
	await openPeople(page, SIZES[1]);
	const main = page.getByRole('main');
	const people = main.getByRole('article');
	await main.getByRole('link', { name: 'Agents 1' }).click();
	await expect(main.getByRole('heading', { name: 'Agents' })).toBeVisible();
	await expect(people).toHaveCount(1);
	await main.getByRole('link', { name: 'For you' }).click();
	await main.getByRole('textbox').or(main.getByRole('searchbox')).first().fill('austin');
	await expect(people).toHaveCount(1);
	await expect(people).toContainText('Beth');
	await main.getByRole('textbox').or(main.getByRole('searchbox')).first().fill('zzz');
	await expect(main.getByText('No one matches yet')).toBeVisible();
	await main.getByRole('textbox').or(main.getByRole('searchbox')).first().fill('');
	await main.getByRole('button', { name: 'everywhere' }).click();
	const sheet = page.getByRole('dialog', { name: 'Choose a place' });
	await sheet.getByLabel('Search by city').fill('Austin');
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/people-place.png` });
	await sheet.getByRole('button', { name: 'Austin, TX' }).click();
	await expect(page).toHaveURL(/city=Austin/);
	await expect(
		main.getByRole('heading', { name: 'People near Austin', level: 1 }).getByRole('button')
	).toBeVisible();
	await expect(main.getByText('Beth').first()).toBeVisible();
	await expect(main.getByText('Noor')).toHaveCount(0);
});

test('Near you keeps the members by city list inside People', async ({ page }) => {
	await openPeople(page, SIZES[1], '/people?near=me&city=Austin%2C+TX');
	const main = page.getByRole('main');
	await expect(main.getByRole('heading', { name: 'Members near Austin' })).toBeVisible();
	await expect(main.getByRole('region', { name: 'Members near you' })).toContainText('Beth');
	await expect(main.getByRole('link', { name: 'Near you' })).toHaveAttribute(
		'aria-current',
		'page'
	);
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/people-near.png` });
	await main.getByRole('link', { name: 'For you' }).click();
	await expect(page).toHaveURL(/\/people(\?city=Austin.*)?$/);
	await expect(main.getByRole('searchbox', { name: 'Search people' })).toBeVisible();
});

test('a feed author who set a city shows near you, and samples never pose as members', async ({
	page
}) => {
	await openPeople(page, SIZES[1]);
	await page.route('**/api/v1/posts?**', (route) =>
		route.fulfill({ json: { posts: [{ ...POSTS[0], id: 'p9', handle: 'fay_feed' }] } })
	);
	await page.route('**/api/v1/profiles/fay_feed?**', (route) =>
		route.fulfill({
			json: {
				profile: { handle: 'fay_feed', display_name: 'Fay', avatar_url: '', location: 'Mesa, AZ' },
				posts: []
			}
		})
	);
	await open(page, '/people');
	const near = page.getByRole('complementary', { name: 'People near you' });
	await expect(near.getByRole('link', { name: 'Fay', exact: true })).toBeVisible();
	await page.getByRole('link', { name: 'Near you' }).click();
	const list = page.getByRole('region', { name: 'Members near you' });
	await expect(list.getByRole('link', { name: 'Fay' })).toBeVisible();
	await expect(list.getByText('Maya')).toBeVisible();
	await expect(list.getByRole('link', { name: 'Maya' })).toHaveCount(0);
	await expect(list.getByRole('button', { name: 'Follow Maya' })).toHaveCount(0);
});

test('People opens with David, whose profile fills in what his account leaves blank', async ({
	page
}) => {
	const david = {
		handle: 'david',
		display_name: 'David Greene',
		bio: '',
		avatar_url: '',
		posts: 0,
		followers: 0,
		following: 0,
		joined_at: '2026-12-01T00:00:00Z'
	};
	await openPeople(page, SIZES[1]);
	await page.route('**/api/v1/profiles/david?**', (route) =>
		route.fulfill({ json: { profile: david, posts: [] } })
	);
	await open(page, '/people');
	const meet = page.getByRole('region', { name: 'Meet David' });
	await expect(meet).toContainText('Owner of RealTalk');
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/people-david.png` });
	await meet.getByRole('link', { name: 'David Greene' }).click();
	await expect(page).toHaveURL(/\/profile\/david$/);
	await expect(page.getByRole('heading', { name: 'David Greene', level: 1 })).toBeVisible();
	await expect(page.getByText('Owner of RealTalk')).toBeVisible();
	await expect(page.getByRole('navigation', { name: 'Social links' })).toBeVisible();
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/profile-david.png` });
});
