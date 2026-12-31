import { expect, test } from '@playwright/test';
import { open, visitAsMember } from '../../tests/support/visitor.js';

const SHOTS = process.env.WATCHLIST_SHOTS;
const ELM = 'property:12 elm st phoenix az 85001';
const SIZES = {
	phone: { width: 390, height: 844 },
	desktop: { width: 1440, height: 900 }
};
const HOMES = [
	['12 Elm St, Phoenix, AZ 85001', '300000', '2400'],
	['212 Cherry Street, Cleveland, OH 44102', '175000', '1650'],
	['8 Lake View Drive, Austin, TX 78701', '420000', '2900'],
	['77 Birch Road, Tampa, FL 33602', '265000', '2100']
];
const hour = 3600000;

function reminderDoc(id, dealId, title, place, hours) {
	return {
		id,
		deal_key: dealId,
		title,
		place,
		href: `/watchlist?${new URLSearchParams({ home: dealId })}`,
		at: new Date(Date.now() + hours * hour).toISOString()
	};
}

async function visit(page, size, path = '/watchlist', theme = 'light') {
	const calls = [];
	const kept = new Map(
		[
			reminderDoc('due-1', ELM, 'Call Ana about the roof', HOMES[0][0], -2),
			reminderDoc(
				'soon-1',
				'property:212 cherry street cleveland oh 44102',
				'Follow up with the owner',
				HOMES[1][0],
				30
			)
		].map((doc) => [doc.id, doc])
	);
	await page.setViewportSize(size);
	await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme });
	await visitAsMember(page);
	await page.addInitScript((homes) => {
		if (localStorage.getItem('rt_analyze_properties')) return;
		localStorage.setItem(
			'rt_analyze_properties',
			JSON.stringify(
				homes.map(([address, price, rent]) => ({
					address,
					price,
					rent,
					image: '',
					details: null,
					savedAt: '2026-12-01T10:00:00Z'
				}))
			)
		);
		localStorage.setItem(
			'rt_vault_deals',
			JSON.stringify({
				'property:12 elm st phoenix az 85001': {
					contact: { role: 'agent', name: 'Ana Ruiz', phone: '602-555-0142', email: 'ana@test.dev' }
				},
				'property:8 lake view drive austin tx 78701': { stage: 'offer' }
			})
		);
	}, HOMES);
	await page.route('**/api/v1/reminders**', (route) => {
		const request = route.request();
		const id = decodeURIComponent(new URL(request.url()).pathname.split('/reminders/')[1] ?? '');
		calls.push([request.method(), id]);
		if (request.method() === 'PUT') kept.set(id, { id, ...request.postDataJSON() });
		if (request.method() === 'DELETE') {
			kept.delete(id);
			return route.fulfill({ status: 204 });
		}
		return route.fulfill({ json: { reminders: [...kept.values()] } });
	});
	await open(page, path);
	return { calls, kept };
}

const row = (page, street) => page.getByRole('button', { name: street, exact: true });

async function expectNoSidewaysScroll(page) {
	const wider = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(wider).toBeLessThanOrEqual(0);
}

for (const [device, size] of Object.entries(SIZES)) {
	test(`the Watchlist groups homes and opens one at a time on a ${device}`, async ({ page }) => {
		await visit(page, size);
		const due = page.getByRole('region', { name: 'Follow up now' });
		await expect(row(due, '12 Elm St')).toBeVisible();
		await expect(
			row(page.getByRole('region', { name: 'Offers' }), '8 Lake View Drive')
		).toBeVisible();
		await expect(page.getByRole('region', { name: 'Watching' }).getByRole('article')).toHaveCount(
			2
		);
		await expectNoSidewaysScroll(page);
		if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-list.png` });

		await row(page, '12 Elm St').click();
		await expect(page.getByRole('link', { name: 'Call Ana Ruiz' })).toHaveAttribute(
			'href',
			'tel:6025550142'
		);
		await expectNoSidewaysScroll(page);
		if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-open.png`, fullPage: true });
		for (const name of ['Follow up', 'Contact', 'Numbers', 'Offer']) {
			await page.getByRole('button', { name: new RegExp(`^${name} `) }).click();
			const sheet = page.getByRole('dialog', { name });
			await expect(sheet).toBeVisible();
			const box = await sheet.boundingBox();
			if (size.width < 600) expect(Math.round(box.y + box.height)).toBe(size.height);
			if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-${name}.png` });
			await page.keyboard.press('Escape');
			await expect(sheet).toBeHidden();
		}
		await row(page, '77 Birch Road').click();
		await expect(row(page, '12 Elm St')).toHaveAttribute('aria-expanded', 'false');
	});

	test(`the bell lists follow-ups and Done finishes one on a ${device}`, async ({ page }) => {
		const { calls } = await visit(page, size, '/watchlist?home=none');
		await page.getByRole('button', { name: 'Notifications, 1 new' }).click();
		const panel = page.getByRole('dialog', { name: 'Notifications' });
		await expect(panel.getByText('Follow up with the owner')).toBeVisible();
		await expectNoSidewaysScroll(page);
		if (SHOTS) await page.screenshot({ path: `${SHOTS}/${device}-bell.png` });
		await panel.getByRole('button', { name: 'Done: Call Ana about the roof' }).click();
		await expect(panel.getByText('Call Ana about the roof')).toBeHidden();
		await expect(page.getByRole('region', { name: 'Follow up now', exact: true })).toHaveCount(0);
		await expect.poll(() => calls).toContainEqual(['DELETE', 'due-1']);
		await page.keyboard.press('Escape');
		await expect(panel).toBeHidden();
	});
}

test('a new reminder is saved to the account and replaces the overdue one', async ({ page }) => {
	const { kept } = await visit(page, SIZES.desktop, `/watchlist?home=${encodeURIComponent(ELM)}`);
	await expect(row(page, '12 Elm St')).toHaveAttribute('aria-expanded', 'true');
	await page.getByRole('button', { name: /^Follow up / }).click();
	await page.getByRole('button', { name: 'Next week' }).click();
	await expect(page.getByRole('region', { name: 'Follow up now' })).toHaveCount(0);
	await expect.poll(() => kept.has('due-1')).toBe(false);
	await expect
		.poll(() => [...kept.values()].filter((doc) => doc.deal_key === ELM).map((doc) => doc.title))
		.toEqual(['Follow up with Ana Ruiz']);
});

test('taking a home off the Watchlist takes its reminders with it', async ({ page }) => {
	const { kept } = await visit(page, SIZES.desktop, `/watchlist?home=${encodeURIComponent(ELM)}`);
	await page.getByRole('button', { name: 'Stage: Watchlist' }).click();
	await page.getByRole('menuitem', { name: 'Remove from Watchlist' }).click();
	await expect(row(page, '12 Elm St')).toHaveCount(0);
	await expect.poll(() => kept.has('due-1')).toBe(false);
});

test('a reminder that comes due shows at the top right', async ({ page }) => {
	await page.addInitScript(() => {
		if (localStorage.getItem('rt_reminders')) return;
		localStorage.setItem(
			'rt_reminders',
			JSON.stringify([
				{ id: 'now-1', title: 'Send the offer', at: new Date(Date.now() - 1000).toISOString() }
			])
		);
	});
	await visit(page, SIZES.desktop);
	const box = await page.getByText('Reminder: Send the offer').boundingBox();
	expect(box.x).toBeGreaterThan(SIZES.desktop.width / 2);
	expect(box.y).toBeLessThan(SIZES.desktop.height / 2);
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/desktop-toast.png` });
});

test('old Track links open the Watchlist', async ({ page }) => {
	await visit(page, SIZES.desktop, '/track');
	await expect(page).toHaveURL(/\/watchlist$/);
});

test('the spreadsheet edits who to call, and opens a home', async ({ page }) => {
	await visit(page, SIZES.desktop, '/watchlist');
	await page.getByRole('button', { name: 'Spreadsheet' }).click();
	const house = page.getByRole('row').filter({ hasText: '12 Elm St' });
	const fill = async (column, text) => {
		await house.getByRole('button', { name: new RegExp(`^${column} for`) }).click();
		await house.getByLabel(column, { exact: true }).fill(text);
		await page.getByRole('heading', { name: 'Watchlist', level: 1 }).click();
		await expect(house).toContainText(column === 'Last contacted' ? 'Dec 1, 2026' : text);
	};
	await fill('Number', '555-0100');
	await fill('Email', 'sam@example.com');
	await fill('Last contacted', '2026-12-01');
	await house.getByRole('button', { name: /Open details$/ }).click();
	await expect(row(page, '12 Elm St')).toBeVisible();
	await expect(page.getByRole('table')).toHaveCount(0);
});

test('the Watchlist in the dark', async ({ page }) => {
	await visit(page, SIZES.desktop, `/watchlist?home=${encodeURIComponent(ELM)}`, 'dark');
	await expect(row(page, '12 Elm St')).toBeVisible();
	if (SHOTS) await page.screenshot({ path: `${SHOTS}/dark-open.png` });
});
