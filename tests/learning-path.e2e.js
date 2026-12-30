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
			await expect(page.getByText(path.headline)).toBeVisible();
			await expect(page.locator('.unit h2')).toHaveText(path.units.map((unit) => unit.title));
			await expect(page.getByText('You want to flip homes')).toBeVisible();
			await expect(page.getByRole('link', { name: 'Change my answers' })).toBeVisible();
			await expect(page.getByText(/Training mode|Learning mode|SYSTEM ONLINE/)).toHaveCount(0);
			await expectNoSidewaysScroll(page);
		});

		test('someone without answers gets the beginner path and an invite', async ({ page }) => {
			await page.goto('/learn');
			await expect(page.locator('.unit h2').first()).toHaveText('First steps');
			await expect(page.getByRole('link', { name: 'Make it mine' })).toHaveAttribute(
				'href',
				'/welcome?next=/learn'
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
			await expect(page.getByText(/\b1 of \d+ lessons/)).toBeVisible();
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
	await page.getByRole('button', { name: 'Library' }).click();
	for (const subject of SUBJECTS) {
		await expect(page.locator(`.paths a[href="${subject.href}"]`)).toHaveCount(1);
	}
	await expect(page.getByText(/ATLAS|Training|Learning mode/i)).toHaveCount(0);
	await expectNoSidewaysScroll(page);
});

test('every subject row fits its list on a phone', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/learn');
	const spill = (list) =>
		page.locator(list).evaluateAll((lists) =>
			lists.flatMap((el) => {
				const edge = el.getBoundingClientRect().right + 1;
				return [...el.querySelectorAll('.rt-course-row__link')]
					.filter((row) => row.getBoundingClientRect().right > edge)
					.map((row) => row.textContent);
			})
		);
	await expect(page.locator('.subjects__list a').first()).toBeVisible();
	expect(await spill('.subjects__list')).toEqual([]);
	await page.getByRole('button', { name: 'Library' }).click();
	await expect(page.locator('.paths a').first()).toBeVisible();
	expect(await spill('.rt-course-group__rows')).toEqual([]);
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
