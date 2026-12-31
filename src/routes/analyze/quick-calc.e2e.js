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
		.filter({ has: page.locator('.quick__row-name', { hasText: /^Square footage$/ }) })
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
	for (const name of [
		'Property tax',
		'Insurance',
		'HOA',
		'Property management',
		'Vacancy',
		'Maintenance',
		'Capital expenditures'
	]) {
		await expect(page.locator('.quick__row').filter({ hasText: name })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
		await page.keyboard.press('Enter');
	}
	const receipt = page.getByRole('dialog', { name: 'Deal receipt' });
	await expect(receipt).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(receipt).toBeHidden();
	await expect(page.locator('.stack__item dt')).toHaveText([
		'Loan',
		'Bills',
		'Set aside',
		'Profit'
	]);
	await expect(page.locator('.result-chart .stack__legend')).toBeVisible();
});

for (const name of ['Closing costs', 'PMI', 'Property tax', 'Insurance'])
	test(`the ${name} estimate can be kept without typing it`, async ({ page }) => {
		await open(page, filled);
		await page.locator('.quick__row').filter({ hasText: name }).click();
		const next = page.locator('.quick__pad-actions').getByRole('button').last();
		await expect(next).toBeEnabled();
		await next.click();
		await expect(page.locator('.quick__row').filter({ hasText: name })).toHaveClass(
			/quick__row--filled/
		);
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

const amountIn = async (box) =>
	Number((await box.locator('.quick__row-value').innerText()).replace(/[^\d.]/g, ''));
const flipPer = (box) => box.locator('.quick__box-per').getByRole('button').click();

test('property tax and insurance each switch between mo and yr on their own', async ({ page }) => {
	await open(page, filled);
	const tax = page.locator('.quick__box').filter({ hasText: 'Property tax' });
	const insurance = page.locator('.quick__box').filter({ hasText: 'Insurance' });
	await expect(tax.locator('.quick__row-value--guess')).toHaveText(/^\$[1-9][\d,]*$/);
	const month = await amountIn(tax);
	const other = await amountIn(insurance);
	await flipPer(tax);
	await expect.poll(() => amountIn(tax)).toBeGreaterThan(month * 11);
	expect(await amountIn(insurance)).toBe(other);
	await tax.locator('.quick__row').click();
	for (const digit of '2400') await page.keyboard.press(digit);
	await expect(tax).toContainText('$2,400');
	await flipPer(tax);
	await expect(tax).toContainText('$2,400');
	expect(await amountIn(insurance)).toBe(other);
});

test('Delete stays in the box being typed in', async ({ page }) => {
	await open(page, filled);
	const row = page.locator('.quick__row').filter({ hasText: 'Insurance' });
	await row.click();
	await page.keyboard.press('Backspace');
	await expect(row).toHaveAttribute('aria-pressed', 'true');
	await page.keyboard.press('9');
	await page.keyboard.press('Backspace');
	await page.keyboard.press('Backspace');
	await expect(row).toHaveAttribute('aria-pressed', 'true');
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
	await page.locator('.quick__row').filter({ hasText: 'Sale price' }).click();
	await page.keyboard.type('320000');
	await page.keyboard.press('Enter');
	await expect(page.locator('.result-chart .stack__legend')).toBeVisible();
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
	await open(page, `${filled}&method=short-term&adr=250&occ=70&strOpex=1500&strFurnish=20000`);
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
	await expect(page.locator('.quick__row').filter({ hasText: 'Interest rate' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await page.keyboard.type('7');
	await page.keyboard.press('Enter');
	await expect(page.locator('.quick__row').filter({ hasText: 'Closing costs' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('a plain verdict banner says whether the deal cash flows', async ({ page }) => {
	await open(page, filled);
	await expect(page.locator('.result-chart__banner')).toContainText('This will cash flow');
	await open(page, filled.replace('rent=3000', 'rent=700'));
	const bad = page.locator('.result-chart__banner--bad');
	await expect(bad).toContainText('This won’t cash flow');
	await expect(bad).toContainText('out of your own pocket');
});

test('tiles show the strategy name alone, before and after a result', async ({ page }) => {
	await open(page, '/analyze/cash-flow');
	const tiles = page.locator('.quick__chips .quick__chip');
	await expect(tiles).toHaveCount(9);
	await expect(page.locator('.quick__chip-value')).toHaveCount(0);
	await expect(tiles.filter({ hasText: '—' })).toHaveCount(0);
	await open(page, filled);
	await expect(page.locator('.quick__chip-value')).toHaveCount(0);
	const heights = await tiles.evaluateAll((all) => all.map((tile) => tile.offsetHeight));
	expect(new Set(heights).size).toBe(1);
});

test('the chart over time has a scale and years', async ({ page }) => {
	await open(page, filled);
	await page.getByRole('button', { name: 'Over time' }).click();
	const labels = page.locator('.strategy-chart__label');
	await expect(labels.filter({ hasText: 'Today' })).toBeVisible();
	await expect(labels.filter({ hasText: 'Year 10' })).toBeVisible();
	await expect(labels.filter({ hasText: '$0' })).toBeVisible();
});

test('a deal goes to Analyze in Deal funnel and reopens with its own numbers', async ({ page }) => {
	await open(page, filled);
	await page.locator('.add-funnel').getByRole('button', { name: 'Create a deal card' }).click();
	await page.locator('.add-funnel').getByRole('link', { name: 'See your deal card' }).click();
	await expect(page).toHaveURL(/\/deals\/result/);
	const analyze = page.locator('[data-stage="analyze"]');
	const deal = page.getByRole('dialog', { name: 'Your deals' });
	await expect(deal.getByRole('heading', { level: 1 })).toContainText('12 Elm St');
	await deal.getByRole('button', { name: 'Deal card' }).click();
	await expect(page.getByRole('dialog', { name: 'Deal card' })).toContainText('12 Elm St');
	await page
		.getByRole('dialog', { name: 'Deal card' })
		.getByRole('button', { name: 'Close' })
		.click();
	await deal.getByRole('link', { name: 'Close' }).click();
	await analyze.getByRole('link', { name: '12 Elm St' }).click();
	await expect(page).toHaveURL(/\/deals\/result/);
	await deal.getByRole('button', { name: /Run the numbers/ }).click();
	await page.locator('a[href^="/analyze/cash-flow"][href*="deal=result"]').first().click();
	await expect(page).toHaveURL(/deal=result/);
	await page.locator('.quick__row').filter({ hasText: 'Purchase price' }).click();
	await page.keyboard.type('120000');
	await page.locator('.add-funnel').getByRole('button', { name: 'Update my deal' }).click();
	await page.locator('.add-funnel').getByRole('link', { name: 'See your deal card' }).click();
	await deal.getByRole('link', { name: 'Close' }).click();
	await expect(analyze.getByRole('link', { name: '12 Elm St' })).toHaveCount(1);
});

test('the down payment row shows the cash to close, with closing costs', async ({ page }) => {
	await open(page, '/analyze/cash-flow?address=12+Elm+St&price=300000&down=25&picked=1');
	const row = page.locator('.quick__row').filter({ hasText: 'Down payment' });
	await expect(row).toContainText(/25%\s*of the price/);
	await expect(row.locator('.quick__down-part--cash')).toHaveText(/^\s*\$(?!75,000)[\d,]+\s*$/);
});

test('dragging the price bar changes the purchase price and the result', async ({ page }) => {
	await open(page, filled);
	const card = page.getByRole('region', { name: 'Adjust the price' });
	const bar = card.getByRole('slider', { name: 'House price' });
	const figures = card.locator('dd b');
	const returnShown = page.locator('.quick__return b').first();
	await expect(figures.first()).toHaveText('$100,000');
	const before = await figures.last().innerText();
	await expect(returnShown).toHaveText(before);
	const track = await bar.boundingBox();
	await bar.hover();
	await page.mouse.down();
	await page.mouse.move(track.x + track.width / 4, track.y + track.height / 2, { steps: 5 });
	await page.mouse.up();
	await expect(figures.first()).not.toHaveText('$100,000');
	const after = await figures.last().innerText();
	expect(parseFloat(after)).toBeGreaterThan(parseFloat(before));
	await expect(returnShown).toHaveText(after);
	const price = await figures.first().innerText();
	await expect(page.locator('.quick__row').filter({ hasText: 'Purchase price' })).toContainText(
		price
	);
	await expect(card.getByRole('button')).toHaveCount(0);
});

test('Make it work starts from the price the bar is on', async ({ page }) => {
	await open(page, filled.replace('price=100000', 'price=500000'));
	const card = page.getByRole('region', { name: 'Adjust the price' });
	const bar = card.getByRole('slider', { name: 'House price' });
	const button = page.getByRole('button', { name: 'Make it work!' });
	await expect(card.locator('dd s')).toHaveCount(0);
	expect((await card.boundingBox()).y).toBeLessThan((await button.boundingBox()).y);
	await bar.focus();
	for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowLeft');
	const price = await card.locator('dd b').first().innerText();
	await expect(page.locator('.quick__row').filter({ hasText: 'Purchase price' })).toContainText(
		price
	);
	await button.click();
	await expect(page.getByRole('textbox', { name: 'Return you want (%)' })).toBeVisible();
	await bar.focus();
	for (let n = 0; n < 3; n++) await page.keyboard.press('ArrowRight');
	await expect(card.locator('dd s').first()).toHaveText('$500,000');
});

test('Make it work shows only under a 2% return, and forced equity stays closed until asked', async ({
	page
}) => {
	await open(page, `${filled}&sqft=1600&addSqft=500`);
	const button = page.getByRole('button', { name: 'Make it work!' });
	const returnShown = page.locator('.quick__return b').first();
	expect(parseFloat(await returnShown.innerText())).toBeGreaterThanOrEqual(2);
	await expect(button).toHaveCount(0);
	await expect(page.getByText('Could add about')).toHaveCount(0);
	await page.getByRole('button', { name: 'See forced equity' }).click();
	await expect(page.getByText('Could add about')).toBeVisible();
	await open(page, `${filled.replace('price=100000', 'price=500000')}&addSqft=0`);
	expect(parseFloat((await returnShown.innerText()).replace('−', '-'))).toBeLessThan(2);
	await expect(button).toBeVisible();
});

test('The deal receipt opens only from its button', async ({ page }) => {
	await open(page, filled);
	const receipt = page.getByRole('dialog', { name: 'Deal receipt' });
	const result = page.getByRole('dialog', { name: 'Deal result' });
	await page.getByRole('button', { name: 'Run the numbers', exact: true }).click();
	await expect(result).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(result).toBeHidden();
	await expect(receipt).toBeHidden();
	await expect(page.locator('.deal-receipt')).toHaveCount(0);
	await page.getByRole('button', { name: 'Print deal receipt' }).click();
	await expect(receipt).toBeVisible();
	await expect(receipt.getByRole('button', { name: 'Print', exact: true })).toBeVisible();
});
