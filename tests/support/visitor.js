const ANY_API = '**/api/v1/**';

const randomAddress = () =>
	`10.${Array.from({ length: 3 }, () => Math.floor(Math.random() * 256)).join('.')}`;

export function stubSignIn(page, userId) {
	return page.addInitScript((id) => {
		const user = id ? { id } : null;
		const session = user && {
			id: 'sess_test',
			status: 'active',
			user,
			getToken: async () => 'test-token'
		};
		window.Clerk = {
			status: 'ready',
			loaded: true,
			session,
			user,
			load: () => Promise.resolve(),
			__internal_updateProps: () => {},
			addListener: (listener) => {
				listener({ client: {}, session, user, organization: null });
				window.siteIsReady = true;
			}
		};
	}, userId);
}

export async function visitAsGuest(page) {
	const address = randomAddress();
	await stubSignIn(page, '');
	await page.route(ANY_API, (route) =>
		route.continue({ headers: { ...route.request().headers(), 'x-forwarded-for': address } })
	);
}

export async function visitAsMember(page) {
	await stubSignIn(page, 'user_test');
	await page.route(ANY_API, (route) => route.fulfill({ status: 404, json: {} }));
}

export async function open(page, path) {
	const response = await page.goto(path);
	await page.waitForFunction(() => window.siteIsReady);
	return response;
}
