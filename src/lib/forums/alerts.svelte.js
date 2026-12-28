import { listNotifications, markNotificationsRead } from './api.js';

const CHECK_EVERY_MS = 120000;

export const alerts = $state({ unread: 0 });

async function check() {
	if (document.hidden) return;
	try {
		alerts.unread = (await listNotifications()).filter((n) => !n.read).length;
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
		alerts.unread = 0;
	};
}

export async function clearAlerts() {
	alerts.unread = 0;
	await markNotificationsRead();
}
