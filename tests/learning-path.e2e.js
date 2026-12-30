import { expect, test } from '@playwright/test';
import { lessonFor } from '../src/lib/learn/lesson/build.js';
import { buildPath } from '../src/lib/learn/path.js';
import { SUBJECTS } from '../src/lib/learn/subjects.js';

const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];
const FLIPPER = {
	experience: 'some',
	goals: ['next'],
	location: '',
	investType: 'flipping',
	otherType: '',
	doors: 'few',
	budget: '',
	timeline: 'now'
};

const openLibrary = (page) =>
	page
		.getByRole('group', { name: 'How to learn' })
		.getByRole('button', { name: 'Library' })
		.click();

const remember = (page, entries) =>
	page.addInitScript((saved) => {
		for (const [key, value] of Object.entries(saved)) {
			if (!localStorage.getItem(key)) localStorage.setItem(key, value);
		}
	}, entries);

async function expectNoSidewaysScroll(page) {
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow).toBeLessThanOrEqual(0);
}

async function finishLesson(page, { subjectId, id }) {
	const questions = lessonFor(subjectId, id).steps.filter((step) => step.kind === 'choice');
	const done = page.getByRole('heading', { name: 'Lesson complete' });
	for (let taps = 0; taps < 40 && !(await done.isVisible()); taps += 1) {
		const question = [];
		for (const candidate of questions) {
			if (await page.getByText(candidate.prompt).isVisible()) question.push(candidate);
		}
		const radio = question.length
			? page.getByRole('radio', { name: question[0].options[question[0].answer] })
			: null;
		if (radio && (await radio.isEnabled())) {
			await radio.click();
			await page.getByRole('button', { name: 'Check' }).click();
		}
		await page.getByRole('button', { name: /^(Continue|Finish)$/ }).click();
		await page.waitForTimeout(450);
	}
	await expect(done).toBeVisible();
}

test.beforeEach(async ({ page }) => {
	await page.route(
		(url) => url.hostname !== 'localhost',
		(route) => route.abort()
	);
	await page.route('**/api/**', (route) => route.fulfill({ status: 503, json: {} }));
});

for (const size of SIZES) {
	test.describe(size.name, () => {
		test.use({ viewport: { width: size.width, height: size.height } });

		test('a flipper sees their own units, in order, with nothing from the old screen', async ({
			page
		}) => {
			await remember(page, { 'rt-member-journey': JSON.stringify(FLIPPER) });
			await page.goto('/learn');
			const path = buildPath(FLIPPER);
			const phone = size.width < 768;
			await expect(page.getByText(path.headline)).toBeVisible({ visible: !phone });
			await expect(page.locator('.unit h2')).toHaveText(path.units.map((unit) => unit.title));
			await expect(page.getByText('You want to flip homes')).toBeVisible({ visible: !phone });
			await expect(page.getByText(/Training mode|Learning mode|SYSTEM ONLINE/)).toHaveCount(0);
			await expectNoSidewaysScroll(page);
			await openLibrary(page);
			await expect(page.getByRole('link', { name: 'Change my answers' })).toBeVisible();
			await expect(page.getByText(path.headline)).toBeVisible();
		});

		test('someone without answers gets the beginner path and an invite', async ({ page }) => {
			await page.goto('/learn');
			await expect(page.locator('.unit h2').first()).toHaveText('First steps');
			await openLibrary(page);
			await expect(page.getByRole('link', { name: 'Personalize for me' })).toHaveAttribute(
				'href',
				'/welcome?for=learn'
			);
			await expectNoSidewaysScroll(page);
		});

		test('onboarding ends on the path, and a finished lesson is ticked on it', async ({ page }) => {
			await page.goto('/welcome?next=/learn');
			await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
			await page.getByRole('button', { name: 'Get started' }).click();
			for (let skipped = 0; skipped < 6; skipped += 1) {
				await page.getByRole('button', { name: 'Skip this one' }).click();
			}
			await page.getByRole('radio', { name: /I’ve done a deal or two/ }).click();
			await page.getByRole('button', { name: 'Continue' }).click();
			await page.getByRole('button', { name: 'Continue' }).click();
			await page.getByRole('button', { name: 'Start my learning path' }).click();
			await expect(page).toHaveURL(/\/learn$/);

			const answers = { ...FLIPPER, goals: [], investType: '', doors: '', timeline: '' };
			const [first, second] = buildPath(answers).units[0].lessons;
			const dock = page.locator('.dock');
			await expect(dock).toContainText(first.name);
			await dock.getByRole('link', { name: 'Start' }).click();
			await finishLesson(page, first);
			await page.getByRole('link', { name: 'Back to the path' }).click();
			await expect(page).toHaveURL(/\/learn$/);
			await expect(page.getByRole('link', { name: `${first.name}, done` })).toBeVisible();
			await expect(dock).toContainText(second.name);
			await expect(page.getByText(/\b1 of \d+ lessons/)).toBeVisible({
				visible: size.width >= 768
			});
		});
	});
}

for (const { name, width, height } of SIZES) {
	test.describe(`Personalize for me at ${name} size`, () => {
		test.use({ viewport: { width, height } });

		const ask = (page, title) =>
			expect(page.getByRole('heading', { level: 1, name: title })).toBeFocused();
		const go = (page) => page.getByRole('button', { name: 'Continue' }).click();

		test('someone new answers four questions and sees the path they get', async ({ page }) => {
			await page.goto('/learn');
			await openLibrary(page);
			await page.getByRole('link', { name: 'Personalize for me' }).click();
			await ask(page, 'How much have you done in real estate?');
			await expect(page.getByRole('button', { name: 'Continue' })).toBeDisabled();
			await page.getByRole('radio', { name: /I’m new/ }).click();
			await go(page);
			await ask(page, 'What do you want help with?');
			await expect(page.getByRole('button', { name: 'Hear from real owners' })).toHaveCount(0);
			await page.getByRole('button', { name: 'Avoid a bad market' }).click();
			await go(page);
			await ask(page, 'What do you want to invest in?');
			await page.getByRole('button', { name: 'Fixing and flipping' }).click();
			await go(page);
			await ask(page, 'When do you want to buy?');
			await page.getByRole('button', { name: 'Ready to buy now' }).click();
			await expectNoSidewaysScroll(page);
			await page.getByRole('button', { name: 'See my path' }).click();
			await ask(page, 'Your path is ready');
			const journey = await page.evaluate(() =>
				JSON.parse(localStorage.getItem('rt-member-journey'))
			);
			expect(journey).toMatchObject({
				experience: 'new',
				goals: ['market'],
				investType: 'flipping',
				timeline: 'now'
			});
			const titles = buildPath(journey).units.map((unit) => unit.title);
			await expect(page.locator('.onboarding__point-title')).toHaveText(titles);
			await page.getByRole('button', { name: 'Start my path' }).click();
			await expect(page).toHaveURL(/\/learn$/);
			await expect(page.locator('.unit h2')).toHaveText(titles);
			await openLibrary(page);
			await expect(page.getByRole('link', { name: 'Personalize for me' })).toHaveCount(0);
			await expect(page.getByRole('link', { name: 'Change my answers' })).toBeVisible();
		});

		test('owners are asked about their doors, and other answers are kept', async ({ page }) => {
			await remember(page, {
				'rt-member-journey': JSON.stringify({ ...FLIPPER, location: 'Phoenix, AZ' })
			});
			await page.goto('/learn');
			await openLibrary(page);
			await page.getByRole('link', { name: 'Change my answers' }).click();
			await expect(page.getByRole('radio', { name: /I’ve done a deal or two/ })).toBeChecked();
			await go(page);
			await go(page);
			await go(page);
			await ask(page, 'How many doors do you own?');
			await page.getByRole('button', { name: '1 door' }).click();
			await go(page);
			await page.getByRole('button', { name: 'See my path' }).click();
			const journey = await page.evaluate(() =>
				JSON.parse(localStorage.getItem('rt-member-journey'))
			);
			expect(journey).toMatchObject({ ...FLIPPER, doors: 'one', location: 'Phoenix, AZ' });
		});

		test('skipping goes back to Learn', async ({ page }) => {
			await page.goto('/welcome?for=learn');
			await page.getByRole('button', { name: 'Skip' }).click();
			await expect(page).toHaveURL(/\/learn$/);
		});
	});
}

test('closing a lesson goes back to where it was opened', async ({ page }) => {
	const close = page.getByRole('link', { name: 'Close lesson' });
	await page.goto('/learn/play/deal-analysis/quick-screens?from=path');
	await expect(close).toHaveAttribute('href', '/learn');
	await page.goto('/learn/play/deal-analysis/quick-screens');
	await expect(close).toHaveAttribute('href', '/learn/deal-analysis');
});

test('the library is one plain list of subjects', async ({ page }) => {
	await page.goto('/learn');
	await openLibrary(page);
	for (const subject of SUBJECTS) {
		await expect(page.locator(`.paths a[href="${subject.href}"]`)).toHaveCount(1);
	}
	await expect(page.getByText(/ATLAS|Training|Learning mode/i)).toHaveCount(0);
	await expectNoSidewaysScroll(page);
});

test.describe('Learn on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 } });

	test('the path is only the unit, the steps and the start card', async ({ page }) => {
		await page.goto('/learn');
		const unit = page.locator('.unit').first();
		await expect(unit.locator('.node').first()).toBeVisible();
		await expect(page.locator('.subjects')).toBeHidden();
		await expect(page.locator('.path__line').first()).toBeHidden();
		const disc = await unit.locator('.node__button').first().boundingBox();
		const label = await unit.locator('.node__label').first().boundingBox();
		expect(label.x).toBeGreaterThanOrEqual(disc.x + disc.width);
		const second = await unit.locator('.node__button').nth(1).boundingBox();
		expect(second.y + second.height).toBeLessThan(disc.y);
		await expect(page.getByRole('link', { name: 'Personalize for me' })).toHaveCount(1);
		await expect(page.getByRole('link', { name: 'Personalize for me' })).toBeHidden();

		await page.waitForTimeout(600);
		const head = await unit.locator('.unit-head').boundingBox();
		const bar = await page.locator('.learn__bar').boundingBox();
		expect(Math.round(head.y - (bar.y + bar.height))).toBe(8);
	});

	test('the path opens on the first step, at the bottom, and climbs', async ({ page }) => {
		await page.goto('/learn');
		await expect(page.locator('.dock')).toBeVisible();
		await page.waitForTimeout(900);
		const step = await page.locator('.node--next .node__button').boundingBox();
		const dock = await page.locator('.dock').boundingBox();
		expect(step.y).toBeGreaterThan(844 / 2);
		expect(step.y + step.height).toBeLessThanOrEqual(dock.y);
		expect(dock.y + dock.height).toBeLessThanOrEqual(844);
	});

	test('the path and library tabs stay under the top bar', async ({ page }) => {
		await page.goto('/learn');
		const control = page.getByRole('group', { name: 'How to learn' });
		await expect(control).toHaveCount(1);
		await page.waitForTimeout(900);
		const underHeader = async () => {
			const bar = await page.locator('.site-header:visible').boundingBox();
			const tabs = await control.boundingBox();
			expect(Math.abs(tabs.y - (bar.y + bar.height))).toBeLessThanOrEqual(1);
			expect(Math.round(tabs.width)).toBe(390);
		};
		await underHeader();
		await control.getByRole('button', { name: 'Library' }).click();
		await expect(page.locator('.tiles')).toBeInViewport();
		await underHeader();
		await control.getByRole('button', { name: 'Learning path' }).click();
		await expect(page.locator('.node--next')).toBeInViewport();
		await underHeader();
	});

	test('the library shows one section at a time with every row in line', async ({ page }) => {
		await page.goto('/learn');
		await openLibrary(page);
		const tiles = page.getByRole('navigation', { name: 'Library sections' }).getByRole('link');
		const groups = page.locator('.group');
		await expect(tiles).toHaveCount(await groups.count());
		for (let i = 0; i < (await tiles.count()); i += 1) {
			await tiles.nth(i).click();
			await expect(groups.locator('visible=true').locator('h2')).toHaveCount(1);
			await expect(groups.nth(i)).toBeVisible();
			for (const row of await groups.nth(i).locator('.rt-course-row__link').all()) {
				const box = await row.boundingBox();
				expect(Math.round(box.x)).toBe(16);
				expect(Math.round(box.x + box.width)).toBe(374);
			}
		}
		await expectNoSidewaysScroll(page);
	});
});

test('old training and Learn tab links open Learn', async ({ page }) => {
	await page.goto('/learn/training?tab=strategies');
	await expect(page).toHaveURL(/\/learn$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Your learning path' })).toBeVisible();
	await page.goto('/learn?tab=strategies');
	await expect(page).toHaveURL(/\/learn(\?.*)?$/);
	await expect(page.getByRole('heading', { level: 1, name: 'Your learning path' })).toBeVisible();
});

for (const { name, width, height } of SIZES) {
	test(`the top bar stays put on Learn at ${name} size`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		for (const path of ['/learn', '/learn/construction']) {
			await page.goto(path);
			await expect(page.locator('.node').first()).toBeVisible();
			await page.waitForTimeout(500);
			await page.evaluate(() => window.scrollTo(0, 0));
			await page.mouse.move(width / 2, height / 2);
			await page.mouse.wheel(0, 300);
			await page.waitForTimeout(100);
			await page.mouse.wheel(0, 300);
			await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(400);
			await page.waitForTimeout(500);
			const header = page.locator('.site-header:visible');
			await expect(header).not.toHaveClass(/site-header--hidden/);
			const bar = await header.boundingBox();
			expect(Math.round(bar.y)).toBe(0);
			if (width >= 1024) {
				const card = await page.locator('.subject__card').boundingBox();
				expect(card.y).toBeGreaterThanOrEqual(bar.y + bar.height);
			}
		}
	});
}
