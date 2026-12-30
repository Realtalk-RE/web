import { expect, test } from '@playwright/test';
import { open, visitAsMember } from '../../tests/support/visitor.js';

const RESULTS = [
	{
		id: 'flip',
		name: 'Flip',
		label: 'Profit',
		value: '$42,000',
		up: true,
		values: { price: '180000', arv: '310000' },
		at: '2026-12-20T12:00:00Z'
	},
	{
		id: 'cash-flow',
		name: 'Cash flow',
		label: 'Cash flow',
		value: '−$120/mo',
		up: false,
		values: { price: '280000', rent: '2100', down: '25', rate: '6.5' },
		at: '2026-12-18T12:00:00Z'
	}
];
const SAVED = [
	{ address: '55 Pine St, Phoenix, AZ 85013', price: '280000', rent: '2800' },
	{ address: '9 Lake Dr, Mesa, AZ 85201', price: '315000', rent: '2300' }
];
const PIXEL = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
	'base64'
);

async function openSheet(page) {
	await visitAsMember(page);
	await page.addInitScript(
		([results, saved]) => {
			localStorage.setItem('rt_analyze_results', JSON.stringify(results));
			localStorage.setItem('rt_analyze_properties', JSON.stringify(saved));
		},
		[RESULTS, SAVED]
	);
	const sent = [];
	await page.route('**/api/v1/me/profile', (route) =>
		route.fulfill({ json: { profile: { handle: 'jo' } } })
	);
	let uploads = 0;
	await page.route('**/api/v1/listings/photos', (route) => {
		uploads += 1;
		return route.fulfill({ json: { url: `https://photos.test/${uploads}.png` } });
	});
	await page.route('https://photos.test/**', (route) =>
		route.fulfill({ contentType: 'image/png', body: PIXEL })
	);
	await page.route('**/api/v1/posts**', (route) => {
		if (route.request().method() !== 'POST') return route.fulfill({ json: { posts: [] } });
		const body = route.request().postDataJSON();
		sent.push(body);
		return route.fulfill({
			json: {
				post: { ...body, id: 'new', handle: 'jo', created_at: new Date().toISOString(), poll: null }
			}
		});
	});
	await open(page, '/');
	const dialog = page.getByRole('dialog', { name: 'New thread' });
	await expect(async () => {
		await page
			.getByRole('button', { name: /^(Add a post|Something on your mind\?)$/ })
			.last()
			.click();
		await expect(dialog).toBeVisible({ timeout: 1000 });
	}).toPass();
	return { dialog, sent };
}

test.describe('the posting sheet on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('fills the screen from the bottom with nothing spilling sideways', async ({ page }) => {
		const { dialog } = await openSheet(page);
		await expect
			.poll(async () => {
				const box = await dialog.boundingBox();
				return [box.x, box.width, box.y < 24, Math.round(box.y + box.height)];
			})
			.toEqual([0, 390, true, 844]);
		const sideways = await dialog
			.locator('.rt-thread-composer__body')
			.evaluate((el) => el.scrollWidth > el.clientWidth);
		expect(sideways).toBe(false);
	});

	test('posts a past result with the numbers it was run on', async ({ page }) => {
		const { dialog, sent } = await openSheet(page);
		await dialog.getByRole('tab', { name: 'Calculations' }).click();
		await dialog.getByRole('button', { name: /Flip.*\$42,000/ }).click();
		await expect(dialog.getByRole('group', { name: 'Flip' })).toBeVisible();
		await dialog.getByRole('textbox', { name: 'Write a post' }).fill('Is this flip worth it?');
		const words = await dialog.getByRole('textbox', { name: 'Write a post' }).boundingBox();
		expect(words.height).toBeGreaterThanOrEqual(40);
		const card = await dialog.getByRole('group', { name: 'Flip' }).boundingBox();
		expect(card.y - words.y - words.height).toBeLessThan(12);
		expect(words.height).toBeLessThan(48);
		await dialog.getByRole('button', { name: 'Post', exact: true }).click();
		await expect(dialog).toBeHidden();
		expect(sent[0].category).toBe('fixers');
		expect(sent[0].embed).toEqual({
			kind: 'calculation',
			calculation: { calculator: 'flip', price: '180000', arv: '310000' }
		});
	});

	test('search finds a property and posts it without the street', async ({ page }) => {
		const { dialog, sent } = await openSheet(page);
		await dialog.getByRole('searchbox', { name: 'Search to add' }).fill('pine');
		await expect(dialog.locator('.rt-attach-card')).toHaveCount(1);
		await dialog.getByRole('button', { name: /55 Pine St/ }).click();
		await dialog.getByRole('button', { name: 'Post', exact: true }).click();
		await expect(dialog).toBeHidden();
		expect(sent[0].embed.property.price).toBe(280000);
		expect(JSON.stringify(sent[0])).not.toContain('Pine');
	});

	test('two photos post as a before and after', async ({ page }) => {
		const { dialog, sent } = await openSheet(page);
		await dialog.getByRole('tab', { name: 'Before and after' }).click();
		const file = { name: 'a.png', mimeType: 'image/png', buffer: PIXEL };
		await dialog.getByLabel('Before photo').setInputFiles(file);
		await expect(dialog.locator('.rt-photo-pair img')).toHaveCount(1);
		await dialog.getByLabel('After photo').setInputFiles(file);
		await expect(dialog.getByRole('slider')).toBeVisible();
		await dialog.getByRole('button', { name: 'Post', exact: true }).click();
		await expect(dialog).toBeHidden();
		expect(sent[0].embed).toEqual({
			kind: 'before_after',
			before_after: { before: 'https://photos.test/1.png', after: 'https://photos.test/2.png' }
		});
	});
});

test('dragging a before and after in the forum does not open the post', async ({ page }) => {
	await visitAsMember(page);
	await page.route('https://photos.test/**', (route) =>
		route.fulfill({ contentType: 'image/png', body: PIXEL })
	);
	await page.route('**/api/v1/posts**', (route) =>
		route.fulfill({
			json: {
				posts: [
					{
						id: 'p1',
						handle: 'jo',
						category: 'fixers',
						body: 'New kitchen',
						created_at: new Date().toISOString(),
						reactions: {},
						embed: {
							kind: 'before_after',
							before_after: {
								before: 'https://photos.test/1.png',
								after: 'https://photos.test/2.png'
							}
						}
					}
				]
			}
		})
	);
	await open(page, '/forums');
	const stage = page.locator('.rt-before-after').first();
	await stage.click({ position: { x: 30, y: 100 } });
	await expect
		.poll(async () => Number(await stage.getByRole('slider').getAttribute('aria-valuenow')))
		.toBeLessThan(25);
	await expect(page).toHaveURL(/\/forums$/);
});

test('a wide screen keeps the pop-up window', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const { dialog } = await openSheet(page);
	expect((await dialog.boundingBox()).width).toBe(640);
	await expect(dialog.getByRole('toolbar', { name: 'Add to post' })).toBeVisible();
	await expect(dialog.getByRole('searchbox')).toHaveCount(0);
});

test('two photos post as a before and after on a wide screen', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	const { dialog, sent } = await openSheet(page);
	const tool = dialog.getByRole('button', { name: 'Before and after' });
	const file = { name: 'a.png', mimeType: 'image/png', buffer: PIXEL };
	await tool.click();
	await dialog.getByLabel('Before photo').setInputFiles(file);
	await expect(dialog.locator('.rt-photo-pair img')).toHaveCount(1);
	await dialog.getByLabel('After photo').setInputFiles(file);
	await expect(dialog.getByRole('slider')).toBeVisible();
	await expect(dialog.locator('.rt-photo-pair')).toHaveCount(0);
	await tool.click();
	await expect(dialog.getByRole('slider')).toHaveCount(0);

	await tool.click();
	await dialog.getByLabel('Before photo').setInputFiles(file);
	await expect(dialog.locator('.rt-photo-pair img')).toHaveCount(1);
	await dialog.getByLabel('After photo').setInputFiles(file);
	await expect(dialog.getByRole('slider')).toBeVisible();
	await dialog.getByRole('button', { name: 'Post', exact: true }).click();
	await expect(dialog).toBeHidden();
	expect(sent[0].embed).toEqual({
		kind: 'before_after',
		before_after: { before: 'https://photos.test/3.png', after: 'https://photos.test/4.png' }
	});
});

for (const { width, height } of [
	{ width: 390, height: 844 },
	{ width: 1440, height: 900 }
]) {
	test(`typing @ finds a person to tag at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		const { dialog, sent } = await openSheet(page);
		const everyone = [
			{ handle: 'amy_flips', display_name: 'Amy Reed', role: 'agent' },
			{ handle: 'andre', display_name: 'Andre Cole', role: '' }
		];
		await page.route('**/api/v1/people?**', (route) => {
			const words = new URL(route.request().url()).searchParams.get('q') ?? '';
			return route.fulfill({
				json: { people: everyone.filter((p) => p.handle.includes(words)), has_more: false }
			});
		});
		const field = dialog.getByRole('textbox', { name: 'Write a post' });
		const people = dialog.getByRole('option');
		await field.click();
		await field.pressSequentially('Thanks @');
		await expect(people).toHaveCount(2);
		await page.keyboard.press('Escape');
		await expect(people).toHaveCount(0);
		await expect(dialog).toBeVisible();

		await field.pressSequentially('am');
		await expect(people).toHaveCount(1);
		await page.keyboard.press('Enter');
		await expect(field).toHaveValue('Thanks @amy_flips ');

		await field.pressSequentially('and @an');
		await people.filter({ hasText: 'Andre Cole' }).click();
		await expect(field).toHaveValue('Thanks @amy_flips and @andre ');
		await expect(field).toBeFocused();

		await field.pressSequentially('@zzz');
		await expect(dialog.getByText('Nobody named “zzz”.')).toBeVisible();
		await dialog.getByRole('button', { name: 'Post', exact: true }).click();
		await expect(dialog).toBeHidden();
		expect(sent[0].body).toBe('Thanks @amy_flips and @andre @zzz');
	});
}

test('a tagged name in a post opens that profile', async ({ page }) => {
	await visitAsMember(page);
	await page.route('**/api/v1/posts**', (route) =>
		route.fulfill({
			json: {
				posts: [
					{
						id: 'p1',
						handle: 'jo',
						category: 'fixers',
						body: 'Thanks @amy_flips for the tour',
						created_at: new Date().toISOString(),
						reactions: {}
					}
				]
			}
		})
	);
	await open(page, '/forums');
	await page.getByRole('link', { name: '@amy_flips', exact: true }).click();
	await expect(page).toHaveURL(/\/profile\/amy_flips$/);
});
