import { listNotifications, markNotificationsRead } from './api.js';

const CHECK_EVERY_MS = 120000;

export const alerts = $state({ posts: [] });

async function check() {
	if (document.hidden) return;
	try {
		alerts.posts = (await listNotifications()).filter((n) => !n.read);
	} catch {
		return;
	}
}

export function watchAlerts() {
	check();
	const timer = setInterval(check, CHECK_EVERY_MS);
	document.addEventListener('visibilitychange', check);
	return () => {
		clearInterval(timer);
		document.removeEventListener('visibilitychange', check);
		alerts.posts = [];
	};
}

export async function clearAlerts() {
	alerts.posts = [];
	await markNotificationsRead();
}
