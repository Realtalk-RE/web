import { expect, test } from '@playwright/test';
import { open, visitAsMember } from './support/visitor.js';

const SHOTS = process.env.HELP_SHOTS;
const SIZES = [
	{ name: 'phone', width: 390, height: 844, theme: 'light' },
	{ name: 'desktop', width: 1440, height: 900, theme: 'light' },
	{ name: 'dark desktop', width: 1440, height: 900, theme: 'dark' }
];
const DEAL = 'property:212 cherry street cleveland oh 44102';
const person = (handle, display_name, role, market, followers, bio) => ({
	handle,
	display_name,
	role,
	market,
	followers,
	bio,
	is_following: false,
	avatar_url: ''
});
const PEOPLE = [
	person('ana_builds', 'Ana', 'contractor', 'CLE', 27, 'Kitchens, baths and whole-house rehabs.'),
	person('tom_fixes', 'Tom', 'contractor', 'CLE', 9, 'Roofs, siding and windows.'),
	person('lee_reno', 'Lee', 'contractor', 'PHX', 14, 'Full rehabs for flippers.')
];

async function openDeal(page, size) {
	await page.setViewportSize(size);
	await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: size.theme });
	await visitAsMember(page);
	await page.addInitScript((id) => {
		if (localStorage.getItem('rt_vault_deals')) return;
		localStorage.setItem(
			'rt_analyze_properties',
			JSON.stringify([
				{ address: '212 Cherry Street, Cleveland, OH 44102', price: '175000', image: '' }
			])
		);
		localStorage.setItem(
			'rt_vault_deals',
			JSON.stringify({ [id]: { stage: 'analyze', checks: { numbers: true } } })
		);
	}, DEAL);
	const posts = [];
	await page.route('**/api/v1/people?**', (route) => {
		const role = new URL(route.request().url()).searchParams.get('role');
		const people = PEOPLE.filter((p) => !role || p.role === role);
		return route.fulfill({ json: { people, has_more: false } });
	});
	await page.route('**/api/v1/me/profile', (route) =>
		route.fulfill({ json: { profile: { handle: 'sam', avatar_url: '' } } })
	);
	await page.route('**/api/v1/posts', (route) => {
		posts.push(route.request().postDataJSON());
		return route.fulfill({ json: { post: { id: 'q1', handle: 'sam', body: 'Hi' } } });
	});
	await open(page, `/deals/${encodeURIComponent(DEAL)}`);
	return posts;
}

for (const size of SIZES) {
	test(`a step finds a person nearby and asks them without leaving the deal on a ${size.name}`, async ({
		page
	}) => {
		const shot = (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}-${size.name}.png` });
		const posts = await openDeal(page, size);
		const step = page.getByRole('region', { name: 'Estimate rehab' });
		await expect(step.getByRole('button', { name: /^Ask (Ana|Tom|Lee)$/ })).toHaveCount(2);
		await step.evaluate((node) => node.scrollIntoView({ block: 'start' }));
		await shot('step');

		await step.getByRole('button', { name: 'See all' }).click();
		const finder = page.getByRole('dialog', { name: 'Find a contractor' });
		await expect(finder.getByText('In other places')).toBeVisible();
		await expect(finder.getByRole('button', { name: 'Ask Lee' })).toBeVisible();
		await shot('finder');
		await finder.getByRole('searchbox').fill('kitchens');
		await expect(finder.getByRole('button', { name: 'Ask Tom' })).toHaveCount(0);
		await finder.getByRole('button', { name: 'Ask Ana' }).click();

		const ask = page.getByRole('dialog', { name: 'Ask Ana' });
		await expect(ask.getByLabel('Your question')).toHaveValue(/^@ana_builds .* in Cleveland\./);
		await shot('ask');
		await ask.getByRole('button', { name: 'Post question' }).click();
		await expect(step.getByRole('link', { name: /You asked Ana/ })).toHaveAttribute(
			'href',
			'/forums/q1'
		);
		expect(posts).toHaveLength(1);
		expect(posts[0].city_label).toBe('CLE');
		expect(posts[0].body).not.toContain('Cherry');
		await shot('asked');

		const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(wide).toBeLessThanOrEqual(0);
	});
}
