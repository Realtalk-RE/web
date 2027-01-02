import { expect, test } from '@playwright/test';
import { open, visitAsGuest, visitAsMember } from '../../tests/support/visitor.js';

const HYDRATED_MS = 15000;

const FILE = `Address,City,State,Current value,Purchase price,Monthly rent,Property tax,Insurance,Login,Password
12 Sample St,Mesa,AZ,400000,300000,2500,2400,1800,someone,hunter2
Total,,,400000,300000,2500,,,,
`;

const row = (page, address) =>
	page
		.getByRole('region', { name: 'My doors', exact: true })
		.last()
		.getByRole('row')
		.filter({ hasText: address });

async function typeInto(page, label, value) {
	const box = page.getByLabel(label, { exact: true });
	await expect(box).toBeVisible({ timeout: HYDRATED_MS });
	await box.fill(value);
}

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.addInitScript(() =>
		localStorage.setItem('rt-sneaky-preorder-seen', String(Date.now()))
	);
});

test('a house typed in by hand keeps the suggested costs and lands in My doors', async ({
	page
}) => {
	await open(page, '/portfolio?add=new');
	await page.getByRole('button', { name: 'Next' }).click();
	await expect(page.getByText('Enter the address.')).toBeVisible();
	await typeInto(page, 'Address', '31 Sample Ln');
	await typeInto(page, 'City and state', 'Mesa, AZ');
	await typeInto(page, 'Purchase price', '365000');
	await typeInto(page, 'Value today', '400000');
	await page.getByRole('button', { name: 'Next' }).click();
	await typeInto(page, 'Down payment', '365000');
	await page.getByRole('button', { name: 'Next' }).click();
	await typeInto(page, 'Rent', '2500');
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'No, it’s paid off' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'I do' }).click();
	await page.getByRole('button', { name: 'Add to My doors' }).click();
	await expect(page).toHaveURL(/\/portfolio$/);
	await expect(page.getByText('31 Sample Ln added to My doors.')).toBeVisible();
	await expect(row(page, '31 Sample Ln')).toContainText('No mortgage');
	await expect(row(page, '31 Sample Ln')).toContainText('$2,500');
	await expect(page.getByText(/^30-day change starts/)).toHaveCount(2);
	await expect(page.getByRole('img', { name: /^Value of my portfolio/ })).toHaveCount(0);

	await open(page, '/portfolio');
	await page.getByRole('button', { name: /Open deal card/ }).click();
	await page.getByRole('link', { name: 'Edit property' }).click();
	await page.getByRole('button', { name: 'Delete property' }).click();
	await page.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByRole('button', { name: /Future property 1/ })).toBeVisible();
	await expect(row(page, '31 Sample Ln')).toHaveCount(0);
	expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('365000');
});

async function skipTown(page) {
	await page.addInitScript(() => {
		const original = HTMLCanvasElement.prototype.getContext;
		HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
			return kind.startsWith('webgl') ? null : original.call(this, kind, ...rest);
		};
	});
}

test('At a glance sits above Detailed look and says what the graph measures', async ({ page }) => {
	await skipTown(page);
	await open(page, '/me/profile?tab=doors');
	const glance = page.getByRole('region', { name: 'At a glance' });
	await expect(glance.getByText('Loans and cash flow aren’t counted.')).toBeVisible({
		timeout: HYDRATED_MS
	});
	await expect(glance.getByRole('img', { name: /^Value of demo portfolio/ })).toBeVisible();
	const detail = page.getByRole('heading', { name: 'Detailed look' });
	expect((await glance.boundingBox()).y).toBeLessThan((await detail.boundingBox()).y);
});

test('Detailed look is the one property table, with graphs, sorting and totals', async ({
	page
}) => {
	await skipTown(page);
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/portfolio');
	const list = page.getByRole('region', { name: 'My doors', exact: true }).last();
	const table = list.getByRole('table');
	await expect(table.getByRole('img', { name: 'Mesa ranch value, past year' })).toBeVisible({
		timeout: HYDRATED_MS
	});
	await expect(page.getByRole('table')).toHaveCount(1);
	const names = table.locator('tbody b');
	await expect(names).toHaveText(['Austin fourplex', 'Mesa ranch', 'Indy duplex']);
	await expect(list.getByText('Sorted by property value, high to low')).toBeVisible();
	await table.getByRole('button', { name: 'Interest rate', exact: true }).click();
	await expect(list.getByText('Sorted by interest rate, high to low')).toBeVisible();
	await expect(names).toHaveText(['Indy duplex', 'Austin fourplex', 'Mesa ranch']);
	await expect(row(page, 'Total')).toContainText('$1,445,000');
	await expect(row(page, 'Total')).toContainText('$525,000');
});

for (const width of [390, 1440]) {
	test(`Past year stays on the right edge while the other columns scroll, at ${width}px`, async ({
		page
	}) => {
		await skipTown(page);
		await page.setViewportSize({ width, height: 900 });
		await open(page, '/portfolio');
		const graph = page.getByRole('img', { name: 'Mesa ranch value, past year' });
		await expect(graph).toBeVisible({ timeout: HYDRATED_MS });
		await expect(page.getByRole('columnheader').last()).toHaveText('Past year');
		const scroller = page.getByRole('region', { name: /scrolls left and right/ });
		const edge = async () => Math.round((await graph.boundingBox()).x);
		const start = await edge();
		const frame = await scroller.boundingBox();
		expect(start).toBeLessThan(frame.x + frame.width);
		const scrolled = () =>
			scroller.evaluate((el) => ((el.scrollLeft = el.scrollWidth), el.scrollLeft));
		await expect.poll(scrolled).toBeGreaterThan(50);
		expect(await edge()).toBe(start);
	});
}

test('At a glance shows equity, cash flow, properties and what changed in 30 days', async ({
	page
}) => {
	await skipTown(page);
	await open(page, '/portfolio');
	const glance = page.getByRole('region', { name: 'At a glance' });
	await expect(glance.getByText('$1,445,000').first()).toBeVisible({ timeout: HYDRATED_MS });
	const figure = (label) =>
		glance.locator('dl > div').filter({ has: page.getByText(label, { exact: true }) });
	await expect(figure('Equity')).toContainText('$525,000');
	await expect(figure('Equity')).toContainText('in the last 30 days');
	await expect(figure('Cash flow / mo')).toContainText('+$70 in the last 30 days');
	await expect(figure('Properties')).toContainText(/3\s*7 doors/);
});

test('a house you already own gets a deal card, and the shared link leaves out the address', async ({
	page
}) => {
	await page.addInitScript(() => {
		Object.defineProperty(navigator, 'share', {
			value: async (shared) => (window.sharedCard = shared)
		});
	});
	await open(page, '/portfolio?add=new');
	await typeInto(page, 'Address', '31 Sample Ln');
	await typeInto(page, 'City and state', 'Mesa, AZ');
	await typeInto(page, 'Purchase price', '365000');
	await typeInto(page, 'Value today', '400000');
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Save and finish later' }).click();
	await page.getByRole('button', { name: /Open deal card/ }).click();
	const dialog = page.getByRole('dialog', { name: 'Deal card' });
	await expect(dialog.getByRole('button', { name: 'Create a deal card' })).toHaveCount(0);
	await dialog.getByRole('link', { name: 'Add rent' }).click();
	await typeInto(page, 'Rent', '2500');
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'No, it’s paid off' }).click();
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Save changes' }).click();

	await page.getByRole('button', { name: /Open deal card/ }).click();
	await dialog.getByRole('button', { name: 'Create a deal card' }).click();
	await expect(dialog.getByText('Shared links leave out the address.')).toBeVisible();
	await expect(dialog.getByRole('button', { name: 'Create a deal card' })).toHaveCount(0);
	await dialog.getByRole('button', { name: 'Share' }).click();
	const shared = await page.evaluate(() => JSON.stringify(window.sharedCard));
	expect(shared).toContain('price=365000');
	expect(shared).not.toContain('Sample');
	await page.goto(JSON.parse(shared).url);
	await expect(page.getByText('$365,000').first()).toBeVisible({ timeout: HYDRATED_MS });
});

test('an imported spreadsheet skips private columns and stays in sync in both displays', async ({
	page
}) => {
	await open(page, '/portfolio?import=file');
	const choosing = page.waitForEvent('filechooser');
	await page.getByRole('button', { name: 'Choose your CSV file' }).click();
	await (
		await choosing
	).setFiles({ name: 'houses.csv', mimeType: 'text/csv', buffer: Buffer.from(FILE) });
	await expect(page.getByText('We found 1 property')).toBeVisible();
	await expect(page.getByText(/We skipped 2 columns that looked private/)).toBeVisible();
	await page.getByRole('button', { name: 'Fill in what’s missing' }).click();
	await page.getByRole('button', { name: 'Add 1 property to My doors' }).click();
	await expect(page.getByText('1 property added to My doors.')).toBeVisible();

	await page.getByRole('button', { name: 'My original display' }).click();
	await page.getByRole('button', { name: /^Monthly rent for 12 Sample St/ }).click();
	await page.getByLabel('Monthly rent', { exact: true }).fill('2750');
	await page.keyboard.press('Enter');
	await expect(row(page, 'Total')).toContainText('2750');
	await page.getByRole('button', { name: 'Real Talk display' }).click();
	await expect(row(page, '12 Sample St')).toContainText('$2,750');

	const saved = await page.evaluate(() => JSON.stringify({ ...localStorage }));
	expect(saved).not.toContain('hunter2');
	expect(saved).not.toContain('someone');
});

test('Optimize opens for everyone in the beta, and the consultation form stays closed', async ({
	page
}) => {
	expect((await page.request.get('/portfolio/consult')).status()).toBe(404);
	expect((await page.request.post('/portfolio/consult/send', { data: {} })).status()).toBe(404);

	await open(page, '/portfolio?add=new');
	await typeInto(page, 'Address', '31 Sample Ln');
	await typeInto(page, 'City and state', 'Mesa, AZ');
	await typeInto(page, 'Purchase price', '365000');
	await typeInto(page, 'Value today', '400000');
	await page.getByRole('button', { name: 'Next' }).click();
	await page.getByRole('button', { name: 'Save and finish later' }).click();
	await page.getByRole('link', { name: 'Optimize my portfolio' }).click();
	await expect(page).toHaveURL(/\/portfolio\/optimize$/);
	await expect(page.getByRole('heading', { name: '31 Sample Ln' })).toBeVisible();
	await page.getByRole('link', { name: 'All properties' }).first().click();
	await expect(page).toHaveURL(/\/portfolio\/optimize\?view=all$/);
	await expect(page.getByRole('heading', { name: 'Your properties' })).toBeVisible();
	await expect(page.getByRole('main').getByText('31 Sample Ln').first()).toBeVisible();
	await expect(page.getByRole('link', { name: 'Talk through my plan' })).toHaveCount(0);
	await page.getByRole('link', { name: 'Back to My doors' }).click();
	await expect(page).toHaveURL(/\/portfolio$/);
});

test('a member’s main numbers go to the account and the private details stay on the device', async ({
	page
}) => {
	const doors = [];
	const sent = [];
	await visitAsMember(page);
	await page.route('**/api/v1/portfolio', async (route) => {
		if (route.request().method() === 'POST') {
			const body = route.request().postDataJSON();
			sent.push(body);
			doors.push({
				...body,
				id: `door-${doors.length + 1}`,
				history: [],
				updated_at: '2026-12-28T00:00:00Z'
			});
			await route.fulfill({ status: 201, json: {} });
		} else await route.fulfill({ json: { properties: doors } });
	});
	await open(page, '/portfolio?add=new');
	await typeInto(page, 'Address', '7 Member Way');
	await typeInto(page, 'City and state', 'Tulsa, OK');
	await typeInto(page, 'Purchase price', '150000');
	await typeInto(page, 'Value today', '180000');
	await page.getByRole('button', { name: 'Next' }).click();
	await typeInto(page, 'Down payment', '41234');
	await page.getByRole('button', { name: 'Save and finish later' }).click();
	await expect(page.getByText('7 Member Way added to My doors.')).toBeVisible();
	await expect(page.getByText(/saved to your account\./)).toBeVisible();

	expect(sent).toHaveLength(1);
	expect(sent[0]).toMatchObject({ purchase_price: 150000, current_value: 180000 });
	expect(JSON.stringify(sent[0])).not.toContain('41234');
	const kept = await page.evaluate(() => JSON.parse(localStorage.getItem('rt-door-details')));
	expect(kept.user_test.details['door-1'].put.down).toBe(41234);
});

test('My doors in the Deal funnel opens on the homes, not the profile', async ({ page }) => {
	await skipTown(page);
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, '/deals');
	const funnel = page.getByRole('navigation', { name: 'Deal funnel', exact: true });
	await funnel.getByRole('link', { name: 'My doors' }).click();
	await expect(page).toHaveURL(/\/portfolio$/);
	await expect(page.getByRole('heading', { name: 'My doors', level: 1 })).toBeVisible();
	await expect(funnel.getByRole('link', { name: 'My doors' })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await expect(page.getByRole('region', { name: 'At a glance' })).toBeInViewport({
		timeout: HYDRATED_MS
	});
	await expect(page.locator('.rt-profile-header')).toHaveCount(0);
});

test('My doors in the profile still works when the rest of the profile doesn’t load', async ({
	page
}) => {
	await visitAsMember(page);
	await page.route('**/api/v1/me/profile*', (route) => route.fulfill({ status: 500, json: {} }));
	await page.route('**/api/v1/portfolio', (route) => route.fulfill({ json: { properties: [] } }));
	await open(page, '/me/profile?tab=doors');
	await expect(page.getByText('You can still use My doors.')).toBeVisible({ timeout: HYDRATED_MS });
	await expect(page.getByRole('button', { name: /Future property 1/ })).toBeVisible();
});
