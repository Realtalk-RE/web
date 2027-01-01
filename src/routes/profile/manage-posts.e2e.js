import { expect, test } from '@playwright/test';

const HANDLE = 'sample_member';
const MINE_ID = '11111111-1111-4111-8111-111111111111';
const SECOND_ID = '22222222-2222-4222-8222-222222222222';
const REPLY_ID = '33333333-3333-4333-8333-333333333333';
const TAKE_ID = '44444444-4444-4444-8444-444444444444';

const serverPost = (id, body, extra = {}) => ({
	id,
	handle: HANDLE,
	avatar_url: '',
	category: 'general',
	city_label: '',
	sentiment: '',
	body,
	created_at: '2026-12-10T10:00:00Z',
	edited: false,
	reactions: {},
	replies: 0,
	reposts: 0,
	shares: 0,
	views: 0,
	mine: true,
	...extra
});

const postsByTab = (mine) => ({
	posts: [
		serverPost(MINE_ID, 'First sample post', { sentiment: 'up', mine }),
		serverPost(SECOND_ID, 'Second sample post', { mine })
	],
	replies: [serverPost(REPLY_ID, 'A sample reply', { parent_id: MINE_ID, mine })],
	articles: [serverPost(TAKE_ID, 'A sample take', { article_id: SECOND_ID, mine })]
});

async function mockProfile(page, { mine = true, failWrites = false } = {}) {
	const writes = [];
	const tabs = postsByTab(mine);
	const everything = Object.values(tabs).flat();
	await page.addInitScript(() => {
		const user = {
			id: 'user_sample',
			firstName: 'Sample',
			lastName: 'Member',
			imageUrl: '',
			hasImage: false,
			organizationMemberships: [],
			emailAddresses: []
		};
		const session = {
			id: 'sess_sample',
			status: 'active',
			user,
			getToken: async () => null,
			lastActiveToken: null,
			factorVerificationAge: null
		};
		window.Clerk = {
			status: 'ready',
			loaded: true,
			user,
			session,
			load: () => Promise.resolve(),
			on: () => {},
			off: () => {},
			addListener: (listener) => {
				listener({ client: { sessions: [session] }, session, user, organization: null });
				return () => {};
			}
		};
	});
	await page.route('**/api/v1/**', (route) => {
		const request = route.request();
		const url = new URL(request.url());
		const id = url.pathname.split('/').pop();
		if (['PATCH', 'DELETE'].includes(request.method())) {
			const body = request.postDataJSON();
			writes.push({ method: request.method(), id, body });
			if (failWrites)
				return route.fulfill({ status: 500, json: { error: 'something went wrong' } });
			if (request.method() === 'DELETE') return route.fulfill({ status: 204 });
			const original = everything.find((post) => post.id === id);
			return route.fulfill({ json: { post: { ...original, ...body, edited: true } } });
		}
		if (url.pathname.endsWith('/me/profile'))
			return route.fulfill({
				json: {
					profile: { handle: HANDLE, avatar_url: '', display_name: '', bio: '', location: '' }
				}
			});
		if (url.pathname.endsWith(`/profiles/${HANDLE}`))
			return route.fulfill({
				json: {
					profile: { handle: HANDLE, avatar_url: '', joined_at: '2026-11-01T00:00:00Z', posts: 2 },
					posts: tabs[url.searchParams.get('tab')] ?? []
				}
			});
		return route.fulfill({ json: {} });
	});
	return writes;
}

const card = (page, text) => page.locator('.rt-post-card').filter({ hasText: text });

async function expectPostCount(page, path, count) {
	const noun = count === 1 ? 'post' : 'posts';
	if (path !== '/me/profile')
		return expect(page.getByText(`${count} ${noun}`, { exact: true })).toBeVisible();
	const stat = page
		.locator('.rt-profile-header__stat')
		.filter({ has: page.getByRole('term').filter({ hasText: new RegExp(`^${noun}$`, 'i') }) });
	await expect(stat.getByRole('definition')).toHaveText(String(count));
}

async function choose(page, text, action) {
	await card(page, text).getByRole('button', { name: 'More', exact: true }).click();
	await page.getByRole('menuitem', { name: action }).click();
}

for (const path of ['/me/profile', `/profile/${HANDLE}`]) {
	test(`${path}: editing a post saves the new words and keeps its sentiment`, async ({ page }) => {
		const writes = await mockProfile(page);
		await page.goto(path);
		await choose(page, 'First sample post', 'Edit');
		const sheet = page.getByRole('dialog', { name: 'Edit post' });
		await expect(sheet.getByRole('textbox')).toHaveValue('First sample post');
		await sheet.getByRole('textbox').fill('  Better words  ');
		await sheet.getByRole('button', { name: 'Save' }).click();
		await expect(sheet).toHaveCount(0);
		await expect(card(page, 'Better words')).toContainText('Edited');
		await expect(card(page, 'Second sample post')).toBeVisible();
		expect(writes).toEqual([
			{ method: 'PATCH', id: MINE_ID, body: { body: 'Better words', sentiment: 'up' } }
		]);
	});

	test(`${path}: deleting a post asks first, then removes only that post`, async ({ page }) => {
		const writes = await mockProfile(page);
		await page.goto(path);
		await choose(page, 'First sample post', 'Delete');
		const dialog = page.getByRole('dialog', { name: 'Delete this post?' });
		await dialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(card(page, 'First sample post')).toBeVisible();
		expect(writes).toEqual([]);
		await choose(page, 'First sample post', 'Delete');
		await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
		await expect(card(page, 'First sample post')).toHaveCount(0);
		await expect(card(page, 'Second sample post')).toBeVisible();
		await expectPostCount(page, path, 1);
		expect(writes).toEqual([{ method: 'DELETE', id: MINE_ID, body: null }]);
	});

	test(`${path}: replies and story takes can be edited and deleted`, async ({ page }) => {
		const writes = await mockProfile(page);
		await page.goto(path);
		await expect(card(page, 'First sample post')).toBeVisible();
		await page.getByRole('tab', { name: 'Replies' }).click();
		await choose(page, 'A sample reply', 'Edit');
		const sheet = page.getByRole('dialog', { name: 'Edit reply' });
		await sheet.getByRole('textbox').fill('A better reply');
		await sheet.getByRole('button', { name: 'Save' }).click();
		await expect(card(page, 'A better reply')).toBeVisible();
		await page.getByRole('tab', { name: 'Articles' }).click();
		await choose(page, 'A sample take', 'Delete');
		await page
			.getByRole('dialog', { name: 'Delete this comment?' })
			.getByRole('button', { name: 'Delete', exact: true })
			.click();
		await expect(card(page, 'A sample take')).toHaveCount(0);
		await expectPostCount(page, path, 2);
		expect(writes.map(({ method, id }) => [method, id])).toEqual([
			['PATCH', REPLY_ID],
			['DELETE', TAKE_ID]
		]);
	});

	test(`${path}: a failed save or delete keeps the post and says why`, async ({ page }) => {
		await mockProfile(page, { failWrites: true });
		await page.goto(path);
		await choose(page, 'First sample post', 'Edit');
		const sheet = page.getByRole('dialog', { name: 'Edit post' });
		await sheet.getByRole('textbox').fill('Better words');
		await sheet.getByRole('button', { name: 'Save' }).click();
		await expect(sheet.getByRole('alert')).toHaveText('We couldn’t save that. Try again.');
		await expect(sheet.getByRole('textbox')).toHaveValue('Better words');
		await sheet.getByRole('button', { name: 'Cancel' }).click();
		await choose(page, 'First sample post', 'Delete');
		const dialog = page.getByRole('dialog', { name: 'Delete this post?' });
		await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
		await expect(dialog.getByRole('alert')).toHaveText('We couldn’t delete this. Try again.');
		await dialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(card(page, 'First sample post')).toBeVisible();
	});

	test(`${path}: deleting a post that is already gone clears it`, async ({ page }) => {
		await mockProfile(page);
		await page.route(`**/api/v1/posts/${MINE_ID}`, (route) =>
			route.fulfill({ status: 404, json: { error: 'not found' } })
		);
		await page.goto(path);
		await choose(page, 'First sample post', 'Delete');
		const dialog = page.getByRole('dialog', { name: 'Delete this post?' });
		await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
		await expect(dialog).toBeHidden();
		await expect(card(page, 'First sample post')).toHaveCount(0);
	});
}

for (const path of ['/me/profile', `/profile/${HANDLE}`]) {
	for (const width of [390, 1280]) {
		test(`${path}: posts line up with the name at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 844 });
			await mockProfile(page);
			await page.goto(path);
			await expect(card(page, 'First sample post')).toBeVisible();
			const nameBox = await page.getByRole('heading', { level: 1 }).boundingBox();
			const avatarBox = await card(page, 'First sample post')
				.locator('.rt-avatar')
				.first()
				.boundingBox();
			expect(Math.abs(avatarBox.x - nameBox.x)).toBeLessThanOrEqual(1);
		});
	}
}

test('empty or overlong words are never sent', async ({ page }) => {
	const writes = await mockProfile(page);
	await page.goto('/me/profile');
	await choose(page, 'First sample post', 'Edit');
	const sheet = page.getByRole('dialog', { name: 'Edit post' });
	await sheet.getByRole('textbox').fill('   ');
	await sheet.getByRole('button', { name: 'Save' }).click();
	await expect(sheet.getByRole('alert')).toHaveText('Write something first.');
	await sheet.getByRole('textbox').fill('a'.repeat(2001));
	await sheet.getByRole('button', { name: 'Save' }).click();
	await expect(sheet.getByRole('alert')).toContainText('2,000 characters');
	expect(writes).toEqual([]);
});

test('someone else’s profile has no edit or delete', async ({ page }) => {
	await mockProfile(page, { mine: false });
	await page.goto(`/profile/${HANDLE}`);
	await expect(card(page, 'First sample post')).toBeVisible();
	await expect(
		card(page, 'First sample post').getByRole('button', { name: 'More', exact: true })
	).toHaveCount(0);
});

test('removing one activity line keeps the rest after a reload', async ({ page }) => {
	await mockProfile(page);
	await page.goto('/me/profile');
	await page.evaluate(() =>
		localStorage.setItem(
			'rt-activity',
			JSON.stringify([
				{ id: 'one', message: 'Saved a sample', icon: 'check', href: '/map', at: Date.now() },
				{ id: 'two', message: 'Followed a sample', icon: 'check', href: '', at: Date.now() }
			])
		)
	);
	await page.goto('/me/profile?tab=activity');
	await page.getByRole('button', { name: 'Remove: Saved a sample' }).click();
	await expect(page).toHaveURL(/tab=activity/);
	await expect(page.getByText('Saved a sample')).toHaveCount(0);
	await page.reload();
	await expect(page.getByText('Followed a sample')).toBeVisible();
	await expect(page.getByText('Saved a sample')).toHaveCount(0);
});

async function saveReminder(page) {
	await page.addInitScript(() => {
		localStorage.setItem(
			'rt_reminders',
			JSON.stringify([
				{
					id: 'sample-reminder',
					title: 'Call the sample lender',
					place: 'Sample home',
					href: '/track',
					at: '2026-12-01T16:00:00Z',
					done: false,
					alerted: true
				}
			])
		);
	});
}

test('the profile picture opens the member’s profile with reminders showing', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await mockProfile(page);
	await saveReminder(page);
	await page.goto('/');
	const header = page.locator('.site-header--desktop');
	await expect(header.getByRole('button', { name: 'Alerts, 1 new' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Reminders', exact: true })).toHaveCount(0);

	await header.getByRole('button', { name: 'Your account' }).click();
	const menu = page.getByRole('navigation', { name: 'Your account' });
	await expect(menu.getByRole('link', { name: 'Notifications' })).toContainText('1');
	await menu.getByRole('link', { name: 'Notifications' }).click();
	await expect(page).toHaveURL(/\/me\/profile#notifications$/);
	const list = page.getByRole('region', { name: 'Reminders', exact: true });
	await expect(list.getByText('Call the sample lender')).toBeVisible();

	await page.getByRole('button', { name: 'Reminders, 1 due' }).click();
	await expect(page).toHaveURL(/\/me\/notifications$/);
	await list.getByRole('button', { name: 'Done' }).click();
	await expect(page.getByText('Call the sample lender')).toHaveCount(0);
});

test('on a phone the profile picture opens the profile with reminders showing', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await mockProfile(page);
	await saveReminder(page);
	await page.goto('/me/notifications');
	await page.locator('.site-header--mobile a[href="/me/profile"]').click();
	await page
		.getByRole('navigation', { name: 'Your account' })
		.getByRole('link', { name: 'Dashboard' })
		.click();
	await expect(
		page.getByRole('region', { name: 'Reminders', exact: true }).getByText('Call the sample lender')
	).toBeVisible();
});

for (const width of [390, 1440]) {
	test(`a member can add a post from their profile at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await mockProfile(page);
		await page.goto('/me/profile');
		await expect(card(page, 'First sample post')).toBeVisible();
		await page.getByRole('button', { name: 'Add a post' }).click();
		const dialog = page.getByRole('dialog', { name: 'New thread' });
		await expect(dialog).toBeVisible();
		await dialog.getByRole('button', { name: 'Cancel' }).click();
		await expect(dialog).toBeHidden();
		await page.getByRole('button', { name: 'Poll', exact: true }).click();
		await expect(dialog).toBeVisible();
		const overflow = await page.evaluate(
			() => document.documentElement.scrollWidth - document.documentElement.clientWidth
		);
		expect(overflow).toBeLessThanOrEqual(0);
	});
}
