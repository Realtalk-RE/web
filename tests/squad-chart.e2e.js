import { expect, test } from '@playwright/test';
import { open, visitAsMember } from './support/visitor.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];
const SHOTS = process.env.SQUAD_SHOTS;

const invite = (id, status, role, name) => ({
	id,
	status,
	person: { id: `p-${id}`, role, name, market: 'PHX', avatar_url: '' }
});

const FILLED = {
	members: [
		invite('1', 'accepted', 'agent', 'Dana Ruiz'),
		invite('2', 'accepted', 'lender', 'Bartholomew Featherstone-Haugh'),
		invite('3', 'accepted', 'manager', 'Sam Ortiz')
	],
	sent: [
		invite('4', 'pending', 'agent', 'Lee Park'),
		invite('5', 'declined', 'agent', 'Kim Hale'),
		invite('6', 'pending', 'manager', 'Ana Cruz')
	],
	received: [],
	joined: []
};
const EMPTY = { members: [], sent: [], received: [], joined: [] };

async function openSquad(page, size, squad, theme = 'light') {
	await page.setViewportSize(size);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.addInitScript((name) => localStorage.setItem('rt-theme', name), theme);
	await visitAsMember(page);
	const removed = [];
	await page.route('**/api/v1/squad**', (route) => route.fulfill({ json: squad }));
	await page.route('**/api/v1/squad/me', (route) => route.fulfill({ json: { pro: null } }));
	await page.route('**/api/v1/squad/pros**', (route) => route.fulfill({ json: { pros: [] } }));
	await page.route('**/api/v1/squad/invites/*', (route) => {
		removed.push(`${route.request().method()} ${route.request().url().split('/').pop()}`);
		return route.fulfill({ json: EMPTY });
	});
	await open(page, '/terms');
	await page.evaluate(async () => {
		const buttons = [...document.querySelectorAll('button')];
		buttons.find((b) => /squad/i.test(b.getAttribute('aria-label') ?? b.textContent))?.click();
	});
	const dialog = page.getByRole('dialog', { name: 'Your squad' });
	await expect(dialog).toBeVisible();
	return { dialog, removed };
}

for (const size of SIZES) {
	for (const [state, squad] of Object.entries({ filled: FILLED, empty: EMPTY })) {
		test(`${state} squad is an org chart on ${size.name}`, async ({ page }) => {
			const { dialog } = await openSquad(page, size, squad);
			await expect(dialog.locator('.chart__branch')).toHaveCount(4);
			await expect(dialog.getByText('Open seat')).toHaveCount(state === 'empty' ? 4 : 1);
			const overflow = await dialog.evaluate((el) => el.scrollWidth - el.clientWidth);
			expect(overflow).toBeLessThanOrEqual(0);
			if (SHOTS) await page.screenshot({ path: `${SHOTS}/${state}-${size.name}.png` });
			if (size.name === 'desktop') {
				const heights = await dialog
					.locator('.chart__lead .rt-card')
					.evaluateAll((cards) => cards.map((card) => Math.round(card.offsetHeight)));
				expect(new Set(heights).size).toBe(1);
			}
		});
	}
}

test('find opens the search and remove takes the person off', async ({ page }) => {
	const { dialog, removed } = await openSquad(page, SIZES[1], FILLED, 'dark');
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/filled-dark.png` });
	await dialog.getByRole('button', { name: 'Find lender' }).click();
	await expect(dialog.getByRole('heading', { name: 'Find a lender' })).toBeVisible();
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/find.png` });
	await dialog.getByRole('button', { name: 'Done' }).click();
	await dialog.getByRole('button', { name: 'Remove Dana Ruiz' }).click();
	await expect(dialog.getByText('Open seat')).toHaveCount(4);
	expect(removed).toEqual(['DELETE 1']);
});
