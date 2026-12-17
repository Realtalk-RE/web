import { expect, test } from '@playwright/test';
import { LINES } from '../src/lib/characters/lines.js';
import { lessonFor } from '../src/lib/learn/lesson/build.js';

const SUBJECT = 'finding-deals';
const TOPIC = 'your-buy-box';
const LESSON_URL = `/learn/play/${SUBJECT}/${TOPIC}`;
const QUESTIONS = lessonFor(SUBJECT, TOPIC).steps.filter((step) => step.kind === 'choice');
const SIZES = [
	{ name: 'phone', width: 390, height: 844 },
	{ name: 'desktop', width: 1440, height: 900 }
];

const yesterday = () => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
const davidIn = (scope) => scope.locator('.rt-character');

async function remember(page, entries) {
	await page.addInitScript((saved) => {
		for (const [key, value] of Object.entries(saved)) localStorage.setItem(key, value);
	}, entries);
}

async function reachQuestion(page, question) {
	const prompt = page.getByText(question.prompt);
	for (let taps = 0; taps < 15 && !(await prompt.isVisible()); taps += 1) {
		await page.getByRole('button', { name: 'Continue' }).click();
		await page.waitForTimeout(450);
	}
	await expect(prompt).toBeVisible();
}

async function answer(page, question, right) {
	const label = right
		? question.options[question.answer]
		: question.options.find((_, i) => i !== question.answer);
	await page.getByRole('radio', { name: label }).click();
	await page.getByRole('button', { name: 'Check' }).click();
}

async function expectNoSidewaysScroll(page) {
	const overflow = await page.evaluate(() => {
		const player = document.querySelector('.player');
		const root = document.documentElement;
		return Math.max(
			root.scrollWidth - root.clientWidth,
			player ? player.scrollWidth - player.clientWidth : 0
		);
	});
	expect(overflow).toBeLessThanOrEqual(0);
}

async function expectClearOfButtons(scope) {
	const face = await davidIn(scope).boundingBox();
	const buttons = await scope.locator('.rt-button, button').all();
	expect(buttons.length).toBeGreaterThan(0);
	for (const button of buttons) {
		const box = await button.boundingBox();
		const apart =
			face.x + face.width <= box.x ||
			box.x + box.width <= face.x ||
			face.y + face.height <= box.y ||
			box.y + box.height <= face.y;
		expect(apart).toBe(true);
	}
}

async function expectReaction(page, moment, mood) {
	const tray = page.locator('.tray');
	await expect(davidIn(tray)).toHaveClass(new RegExp(`rt-character--${mood}`));
	const line = await tray.locator('.tray__line').textContent();
	const title = await tray.locator('.tray__head b').textContent();
	expect(LINES.david[moment]).toContain(line);
	expect(line.startsWith(title.replace('!', '.'))).toBe(false);
	await page.waitForTimeout(450);
	await expectClearOfButtons(tray);
	await expectNoSidewaysScroll(page);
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

		test('David reacts to a wrong answer, a right answer and the finish', async ({ page }) => {
			await page.goto(LESSON_URL);
			await reachQuestion(page, QUESTIONS[0]);

			await answer(page, QUESTIONS[0], false);
			await expectReaction(page, 'wrong', 'oops');
			await expect(page.getByText('Take another look and try again.')).toHaveCount(0);
			await page.getByRole('button', { name: 'Try again' }).click();
			await expect(davidIn(page)).toHaveCount(0);

			await answer(page, QUESTIONS[0], true);
			await expectReaction(page, 'correctAfterRetry', 'happy');
			const line = await page.locator('.tray__line').textContent();
			await expect(davidIn(page)).toHaveClass(/rt-character--idle/);
			await expect(page.locator('.tray__line')).toHaveText(line);

			await reachQuestion(page, QUESTIONS[1]);
			await answer(page, QUESTIONS[1], true);
			await expectReaction(page, 'correct', 'happy');

			await page.getByRole('button', { name: 'Finish' }).click();
			const done = page.locator('.done');
			await expect(done.getByRole('heading', { name: 'Lesson complete' })).toBeVisible();
			await expect(davidIn(done)).toHaveClass(/rt-character--celebrate/);
			expect(LINES.david.lessonDone).toContain(await done.locator('.done__line').textContent());
			await page.waitForTimeout(1200);
			await expectClearOfButtons(done);
			await expectNoSidewaysScroll(page);
		});

		test('a hidden David leaves the lesson as it was', async ({ page }) => {
			await remember(page, {
				'rt-characters-off': '1',
				'rt-learn-progress': JSON.stringify({ streak: 3, lastDay: yesterday() })
			});
			await page.goto(LESSON_URL);
			await reachQuestion(page, QUESTIONS[0]);
			await answer(page, QUESTIONS[0], false);
			await expect(page.locator('.tray__head')).toHaveText('Not quite');
			await expect(page.locator('.tray__why')).toHaveCount(1);
			await expect(davidIn(page)).toHaveCount(0);
			await expect(page.locator('.tray__line')).toHaveCount(0);
			await page.getByRole('button', { name: 'Show me' }).click();
			await expect(davidIn(page)).toHaveCount(0);
			await reachQuestion(page, QUESTIONS[1]);
			await answer(page, QUESTIONS[1], true);
			await page.getByRole('button', { name: 'Finish' }).click();
			await expect(
				page.getByText('4 days in a row. Come back tomorrow to keep it going.')
			).toBeVisible();
			await expect(davidIn(page)).toHaveCount(0);
		});
	});
}

test('a streak gives David a line with the day count', async ({ page }) => {
	await remember(page, {
		'rt-learn-progress': JSON.stringify({ streak: 3, lastDay: yesterday() })
	});
	await page.goto(LESSON_URL);
	for (const question of QUESTIONS) {
		await reachQuestion(page, question);
		await answer(page, question, true);
	}
	await page.getByRole('button', { name: 'Finish' }).click();
	await expect(page.locator('.done__line')).toContainText('4');
	await expect(page.getByText('Come back tomorrow to keep it going.')).toHaveCount(0);
});
