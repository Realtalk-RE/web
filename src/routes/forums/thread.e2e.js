import { expect, test } from '@playwright/test';

const THREAD_ID = '11111111-1111-4111-8111-111111111111';
const MY_REPLY_ID = '22222222-2222-4222-8222-222222222222';
const OTHER_REPLY_ID = '33333333-3333-4333-8333-333333333333';

const serverPost = (id, body, extra = {}) => ({
	id,
	handle: 'sofia_firsttime',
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
	mine: false,
	...extra
});

async function mockThread(
	page,
	{ deleteStatus = 204, threadIsMine = false, signInLoads = false } = {}
) {
	const deleted = [];
	await page.addInitScript((loads) => {
		window.Clerk = {
			status: 'ready',
			loaded: true,
			session: null,
			load: () => (loads ? Promise.resolve() : new Promise(() => {})),
			addListener: () => {}
		};
	}, signInLoads);
	await page.route('**/api/v1/posts/**', (route) => {
		const request = route.request();
		const { pathname } = new URL(request.url());
		if (request.method() === 'DELETE') {
			deleted.push(pathname.split('/').pop());
			return deleteStatus === 204
				? route.fulfill({ status: 204 })
				: route.fulfill({ status: deleteStatus, json: { error: 'something went wrong' } });
		}
		if (pathname.endsWith('/replies'))
			return route.fulfill({
				json: {
					replies: [
						serverPost(MY_REPLY_ID, 'My own reply', { parent_id: THREAD_ID, mine: true }),
						serverPost(OTHER_REPLY_ID, 'Someone else’s reply', { parent_id: THREAD_ID })
					]
				}
			});
		return route.fulfill({
			json: {
				post: serverPost(THREAD_ID, 'How do I start?', { replies: 2, mine: threadIsMine })
			}
		});
	});
	return deleted;
}

const openDelete = async (page) => {
	await page
		.locator('.rt-post-card')
		.getByRole('button', { name: 'More', exact: true })
		.first()
		.click();
	await page.getByRole('menuitem', { name: 'Delete' }).click();
};

test('deleting my reply asks first, then removes only that reply', async ({ page }) => {
	const deleted = await mockThread(page);
	await page.goto(`/forums/${THREAD_ID}`);
	await openDelete(page);
	const dialog = page.getByRole('dialog', { name: 'Delete this reply?' });
	await expect(dialog).toBeVisible();
	expect(deleted).toEqual([]);
	await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByText('My own reply')).toHaveCount(0);
	await expect(page.getByText('Someone else’s reply')).toBeVisible();
	await expect(dialog).toBeHidden();
	expect(deleted).toEqual([MY_REPLY_ID]);
});

test('a failed delete keeps the reply and says why', async ({ page }) => {
	await mockThread(page, { deleteStatus: 500 });
	await page.goto(`/forums/${THREAD_ID}`);
	await openDelete(page);
	const dialog = page.getByRole('dialog', { name: 'Delete this reply?' });
	await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(dialog.getByRole('alert')).toHaveText('something went wrong');
	await expect(page.getByText('My own reply')).toBeVisible();
});

test('deleting my thread goes back to the feed', async ({ page }) => {
	const deleted = await mockThread(page, { threadIsMine: true });
	await page.goto(`/forums/${THREAD_ID}`);
	await openDelete(page);
	const dialog = page.getByRole('dialog', { name: 'Delete this post?' });
	await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page).toHaveURL(/\/$/);
	expect(deleted).toEqual([THREAD_ID]);
});

test('deleting my comment on a story removes it', async ({ page }) => {
	const deleted = await mockThread(page, { signInLoads: true });
	const slug = 'a-story-44444444-4444-4444-8444-444444444444';
	await page.route('**/api/v1/articles/**', (route) =>
		route.fulfill({
			json: new URL(route.request().url()).pathname.endsWith('/replies')
				? { has_more: false, replies: [serverPost(MY_REPLY_ID, 'My take', { mine: true })] }
				: {
						article: {
							id: '44444444-4444-4444-8444-444444444444',
							slug,
							headline: 'A story',
							body: []
						}
					}
		})
	);
	await page.goto(`/news/${slug}/discussion`);
	await openDelete(page);
	const dialog = page.getByRole('dialog', { name: 'Delete this comment?' });
	await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(page.getByText('My take')).toHaveCount(0);
	expect(deleted).toEqual([MY_REPLY_ID]);
});

for (const width of [390, 1280])
	test(`the reply box spans the thread and lines up with posts at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await mockThread(page);
		await page.goto(`/forums/${THREAD_ID}`);
		const composer = page.locator('#reply .rt-post-composer');
		await expect(composer).toBeVisible();
		const column = await page.getByRole('region', { name: 'Thread feed' }).boundingBox();
		expect(column.width).toBe(Math.min(width, 640));
		const box = await composer.boundingBox();
		const post = await page.locator('.rt-post-card').first().boundingBox();
		expect(box.x).toBeCloseTo(post.x, 0);
		expect(box.width).toBeCloseTo(post.width, 0);
		const replyAvatar = await composer.locator('.rt-avatar').first().boundingBox();
		const postAvatar = await page.locator('.rt-post-card .rt-avatar').first().boundingBox();
		expect(replyAvatar.x).toBeCloseTo(postAvatar.x, 0);
	});
