import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from '../../../tests/support/visitor.js';

const filled =
	'/analyze/cash-flow?address=12+Elm+St&sqft=1600&beds=3&homeBaths=2&price=100000&down=25&rate=6.75&term=30&rent=3000&picked=1';

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
	await page.addInitScript(() => sessionStorage.clear());
});

test('arrow navigation can return to the address field', async ({ page }) => {
	await open(page, filled);
	await page
		.locator('.quick__row')
		.filter({ hasText: /^Square footage/ })
		.click();
	await page.keyboard.press('ArrowUp');
	await expect(page.getByLabel('Property address')).toBeFocused();
});

test('mortgage choices do not reveal clear without hover or keyboard focus', async ({ page }) => {
	await open(page, filled);
	await page.locator('.quick__row').filter({ hasText: 'Loan term' }).click();
	await page.mouse.move(0, 0);
	await expect(page.getByRole('button', { name: 'Clear Loan term' })).toBeHidden();
	await expect(page.getByRole('radio', { name: '30 years' })).toHaveAttribute(
		'aria-checked',
		'true'
	);
});

test('estimated expenses fill in and complete the flow', async ({ page }) => {
	await open(page, filled);
	await page.locator('.quick__row').filter({ hasText: 'Property tax' }).click();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Deal result' })).toBeVisible();
	await expect(page.locator('.stack__item dt')).toHaveText([
		'Debt service',
		'Costs + Reserves',
		'Left over'
	]);
	await expect(page.locator('.stack__segment').first()).toBeVisible();
});

for (const name of ['Closing costs', 'PMI', 'Property tax', 'Insurance'])
	test(`the ${name} estimate can be kept without typing it`, async ({ page }) => {
		await open(page, filled);
		await page.locator('.quick__row').filter({ hasText: name }).click();
		const next = page.locator('.quick__pad-actions').getByRole('button').last();
		await expect(next).toBeEnabled();
		await next.click();
		await expect(page.getByRole('dialog', { name: 'Deal result' })).toBeVisible();
	});

test('the chart switch stays below both chart views', async ({ page }) => {
	await open(page, filled);
	const chartSwitch = page.getByRole('group', { name: 'Chart style' });
	const bars = await page.locator('.stack').boundingBox();
	const belowBars = await chartSwitch.boundingBox();
	expect(belowBars.y).toBeGreaterThan(bars.y + bars.height);
	await chartSwitch.getByRole('button', { name: 'Over time' }).click();
	await expect(page.locator('.strategy-chart')).toBeVisible();
	const lines = await page.locator('.strategy-chart').boundingBox();
	const belowLines = await chartSwitch.boundingBox();
	expect(belowLines.y).toBeGreaterThan(lines.y + lines.height);
});

test('a required field cannot move on empty or at zero', async ({ page }) => {
	await open(page, filled);
	await page.locator('.quick__row').filter({ hasText: 'Rent' }).click();
	await page.getByRole('button', { name: 'Clear', exact: true }).click();
	const next = page.locator('.quick__pad-actions').getByRole('button').last();
	await expect(next).toBeDisabled();
	await page.keyboard.press('0');
	await expect(page.getByText('Rent can’t be 0.')).toBeVisible();
	await expect(next).toBeDisabled();
});

test('tax and insurance take a typed zero', async ({ page }) => {
	await open(page, filled);
	await page.locator('.quick__row').filter({ hasText: 'Property tax' }).click();
	await page.keyboard.press('0');
	const next = page.locator('.quick__pad-actions').getByRole('button').last();
	await expect(next).toBeEnabled();
});

test('no chart draws until the numbers are in', async ({ page }) => {
	await open(
		page,
		'/analyze/cash-flow?address=12+Elm+St&sqft=1600&beds=3&homeBaths=2&price=100000&picked=1'
	);
	await expect(page.locator('.result-chart__empty')).toContainText('Rent');
	await expect(page.locator('.stack')).toHaveCount(0);
	await expect(page.locator('.strategy-chart')).toHaveCount(0);
});

test('every deal calculator gets a breakdown chart in the same place', async ({ page }) => {
	await open(page, filled);
	await page.getByRole('navigation', { name: 'Calculators' }).getByText('Flip profit').click();
	await expect(page.locator('.result-chart__empty')).toContainText('Rehab');
	await page.locator('.quick__row').filter({ hasText: 'Rehab' }).click();
	await page.keyboard.type('40000');
	await page.keyboard.press('Enter');
	await page.keyboard.type('320000');
	await page.keyboard.press('Enter');
	await expect(page.locator('.result-chart .stack__bar')).toBeVisible();
	await expect(page.locator('.result-chart .stack__caption')).toHaveText('Sale price/ARV');
	await expect(page.locator('.result-chart .stack__total')).toHaveText('$320,000');
	await expect(page.locator('.result-chart .stack__item dt')).toHaveText([
		'Costs + Reserves',
		'Left over'
	]);
});

test('every strategy line can be switched off', async ({ page }) => {
	await open(page, filled);
	await page
		.getByRole('group', { name: 'Chart style' })
		.getByRole('button', { name: 'Over time' })
		.click();
	const checked = page
		.getByRole('group', { name: 'Strategies to compare' })
		.getByRole('checkbox', { checked: true });
	await expect(checked.first()).toBeVisible();
	while ((await checked.count()) > 0) await checked.first().click();
	await expect(checked).toHaveCount(0);
	await expect(page.locator('.strategy-chart__none')).toBeVisible();
});

test('short-term and long-term rents name the better one', async ({ page }) => {
	await open(page, filled);
	await page
		.getByRole('navigation', { name: 'Calculators' })
		.getByText('Short-term rental')
		.click();
	await page.locator('.quick__row').filter({ hasText: 'Nightly rate' }).click();
	for (const value of ['250', '70', '1500', '20000']) {
		await page.keyboard.type(value);
		await page.keyboard.press('Enter');
	}
	const pickBox = page.getByRole('group', { name: 'Best way to rent it' });
	await expect(pickBox).toContainText('Long-term');
	await expect(pickBox).toContainText('Short-term');
	await expect(pickBox.locator('.result-chart__best')).toHaveCount(1);
	await expect(pickBox).toContainText('cash-on-cash');
});

test('next skips fields that are already filled in', async ({ page }) => {
	await open(
		page,
		'/analyze/cash-flow?address=12+Elm+St&sqft=1600&beds=3&homeBaths=2&price=100000&down=25&rent=3000&picked=1'
	);
	await page.locator('.quick__row').filter({ hasText: 'Purchase price' }).click();
	await page.keyboard.press('Enter');
	await expect(
		page.locator('.quick__row').filter({ hasText: 'Interest rate' }).locator('.quick__editing')
	).toBeVisible();
	await page.keyboard.type('7');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('dialog', { name: 'Deal result' })).toBeVisible();
});

test('a plain verdict banner says whether the deal cash flows', async ({ page }) => {
	await open(page, filled);
	await expect(page.locator('.result-chart__banner')).toContainText('This will cash flow');
	await open(page, filled.replace('rent=3000', 'rent=700'));
	const bad = page.locator('.result-chart__banner--bad');
	await expect(bad).toContainText('This won’t cash flow');
	await expect(bad).toContainText('out of your own pocket');
});

test('tiles show a name alone until there is a result', async ({ page }) => {
	await open(page, '/analyze/cash-flow');
	const tiles = page.locator('.quick__chips .quick__chip');
	await expect(tiles).toHaveCount(7);
	await expect(page.locator('.quick__chip-value')).toHaveCount(0);
	await expect(tiles.filter({ hasText: '—' })).toHaveCount(0);
	await open(page, filled);
	await expect(tiles.first().locator('.quick__chip-value')).toContainText('/mo');
	const heights = await tiles.evaluateAll((all) => all.map((tile) => tile.offsetHeight));
	expect(new Set(heights).size).toBe(1);
});

test('the chart needs only the money numbers, not the house facts', async ({ page }) => {
	await open(
		page,
		'/analyze/cash-flow?address=12+Elm+St&price=100000&down=25&rate=6.75&term=30&rent=3000&picked=1'
	);
	await expect(page.locator('.result-chart .stack__bar')).toBeVisible();
});

test('the chart over time has a scale and years', async ({ page }) => {
	await open(page, filled);
	await page.getByRole('button', { name: 'Over time' }).click();
	const labels = page.locator('.strategy-chart__label');
	await expect(labels.filter({ hasText: 'Today' })).toBeVisible();
	await expect(labels.filter({ hasText: 'Year 10' })).toBeVisible();
	await expect(labels.filter({ hasText: '$0' })).toBeVisible();
});

test('a deal goes to Analyze in Deals and reopens with its own numbers', async ({ page }) => {
	await open(page, filled);
	await page.getByRole('button', { name: 'Add to Deals' }).click();
	await page.getByRole('button', { name: 'See it in Deals' }).click();
	const analyze = page.locator('[data-stage="analyze"]');
	await expect(analyze).toContainText('12 Elm St');
	await expect(analyze.getByText('12 Elm St')).toBeInViewport();
	await analyze.getByRole('link', { name: 'Run numbers' }).click();
	await expect(page).toHaveURL(/deal=result/);
	await expect(page.locator('.quick__row').filter({ hasText: 'Purchase price' })).toContainText(
		'$100,000'
	);
	await page.locator('.quick__row').filter({ hasText: 'Purchase price' }).click();
	await page.keyboard.type('120000');
	await page.getByRole('button', { name: 'Update my deal' }).click();
	await page.getByRole('button', { name: 'See it in Deals' }).click();
	await expect(analyze.getByText('12 Elm St')).toHaveCount(1);
});

test('the down payment row shows the down payment, without closing costs', async ({ page }) => {
	await open(page, '/analyze/cash-flow?address=12+Elm+St&price=300000&down=25&picked=1');
	await expect(page.locator('.quick__row').filter({ hasText: 'Down payment' })).toContainText(
		'25% · $75,000'
	);
});
