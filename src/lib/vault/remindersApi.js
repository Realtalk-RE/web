import { request } from './api.js';
import { toRemote } from './reminderSync.js';

const path = (id) => `/reminders/${encodeURIComponent(id)}`;

export async function fetchReminders() {
	const res = await request('GET', '/reminders');
	const body = res.ok ? await res.json().catch(() => null) : null;
	return { status: res.status, reminders: Array.isArray(body?.reminders) ? body.reminders : null };
}

export const putReminder = async (reminder) =>
	(await request('PUT', path(reminder.id), toRemote(reminder))).status;

export const deleteReminder = async (id) => (await request('DELETE', path(id))).status;
