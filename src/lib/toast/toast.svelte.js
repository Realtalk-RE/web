import { feedback } from '#lib/feedback/index.js';

const HISTORY_KEY = 'rt-activity';
const MAX_HISTORY = 50;

function read() {
	try {
		const stored = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
		return Array.isArray(stored) ? stored.filter((e) => e && typeof e.message === 'string') : [];
	} catch {
		return [];
	}
}

function write(entries) {
	try {
		localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
	} catch {
		return;
	}
}

let current = $state(null);
let history = $state(typeof localStorage === 'undefined' ? [] : read());

export const toasts = {
	get current() {
		return current;
	},
	get history() {
		return history;
	}
};

export function notify(
	message,
	{ icon = 'check', href = '', record = true, actionLabel = '' } = {}
) {
	const entry = {
		id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
		message,
		icon,
		href,
		actionLabel,
		record,
		at: Date.now()
	};
	current = entry;
	feedback(icon === 'check' ? 'success' : 'select');
	if (record) {
		history = [entry, ...history].slice(0, MAX_HISTORY);
		write(history);
	}
	return entry;
}

export function dismiss() {
	current = null;
}

export function removeActivity(id) {
	history = history.filter((entry) => entry.id !== id);
	write(history);
}

export function clearActivity() {
	history = [];
	write(history);
}
