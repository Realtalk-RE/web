import { expect, test } from '@playwright/test';
import { open, visitAsGuest } from './support/visitor.js';

const TESTING_SITE = 'http://localhost:4174';

test.beforeEach(async ({ page }) => {
	await visitAsGuest(page);
});

const catchNotes = async (page, status = 200, json = { ok: true }) => {
	const notes = [];
	await page.route('**/feedback/send', (route) => {
		notes.push(route.request().postDataJSON());
		return route.fulfill({ status, json });
	});
	return notes;
};

test('testing off: no list, and right-click is left alone', async ({ page }) => {
	const response = await open(page, '/testing');
	expect(response.status()).toBe(404);
	await open(page, '/learn');
	await page.getByRole('heading', { level: 1 }).first().click({ button: 'right' });
	await expect(page.getByRole('dialog', { name: 'Quick comment' })).toHaveCount(0);
});

test('testing on: right-click sends a comment with the page and spot', async ({ page }) => {
	const notes = await catchNotes(page);
	await open(page, `${TESTING_SITE}/beta`);
	await page.getByRole('heading', { name: 'Coming soon' }).click({ button: 'right' });
	const box = page.getByRole('dialog', { name: 'Quick comment' });
	await expect(box).toContainText('“Coming soon” on /beta');
	await expect(box).toContainText('How to help us fix it');
	await box.getByRole('button', { name: 'Idea' }).click();
	await box.getByLabel('What would make this better?').fill('Show dates');
	await box.getByLabel('How would you fix it? (optional)').fill('Add a month to each line');
	await box.getByRole('button', { name: 'Send' }).click();
	await expect(box).toHaveCount(0);
	expect(notes).toHaveLength(1);
	expect(notes[0]).toMatchObject({
		kind: 'idea',
		message: 'Show dates',
		fix: 'Add a month to each line',
		page: '/beta',
		spot: 'Coming soon'
	});
});

test('testing on: Shift and text boxes keep the normal menu', async ({ page }) => {
	await open(page, `${TESTING_SITE}/feedback`);
	const box = page.getByRole('dialog', { name: 'Quick comment' });
	await page.getByRole('heading', { level: 1 }).click({ button: 'right', modifiers: ['Shift'] });
	await expect(box).toHaveCount(0);
	await page.getByLabel('Your feedback').click({ button: 'right' });
	await expect(box).toHaveCount(0);
});

test('testing on: a failed send keeps what was typed', async ({ page }) => {
	await catchNotes(page, 502, { error: 'We couldn’t send that. Try again.' });
	await open(page, `${TESTING_SITE}/beta`);
	await page.getByRole('heading', { name: 'Coming soon' }).click({ button: 'right' });
	const box = page.getByRole('dialog', { name: 'Quick comment' });
	await box.getByLabel('What happened?').fill('Nothing loads');
	await box.getByRole('button', { name: 'Send' }).click();
	await expect(box.getByRole('alert')).toHaveText('We couldn’t send that. Try again.');
	await expect(box.getByLabel('What happened?')).toHaveValue('Nothing loads');
});

test('testing on: marks stay after a reload and results can be sent', async ({ page }) => {
	const notes = await catchNotes(page);
	await open(page, `${TESTING_SITE}/testing`);
	await page.getByLabel('Your name (goes with your comments)').fill('Sam');
	const pick = (feature, mark) =>
		page
			.getByRole('group', { name: `${feature} result`, exact: true })
			.getByRole('button', { name: mark })
			.click();
	await pick('Search', 'Works');
	await pick('Settings', 'Broken');
	const box = page.getByRole('dialog', { name: 'Quick comment' });
	await expect(box).toContainText('“Settings” on /me/settings/account');
	await box.getByRole('button', { name: 'Cancel' }).click();
	await page.reload();
	await expect(page.getByText(/^2 of \d+ tried\. 1 broken\.$/)).toBeVisible();
	await page.getByRole('button', { name: 'Send my results' }).click();
	await expect.poll(() => notes.length).toBe(1);
	expect(notes[0].tester).toBe('Sam');
	expect(notes[0].message).toContain('Broken: Settings\nWorking: Search');
});
