import { notify } from '#lib/toast/toast.svelte.js';

const KEY = 'rt_reminders';
const MAX = 200;
const TEXT_LIMIT = 300;
const CHECK_EVERY = 30000;

function read() {
	try {
		const stored = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(stored)
			? stored.filter((r) => r && typeof r.id === 'string' && typeof r.at === 'string')
			: [];
	} catch {
		return [];
	}
}

function write(list) {
	try {
		localStorage.setItem(KEY, JSON.stringify(list));
	} catch {
		return;
	}
}

let list = $state(typeof localStorage === 'undefined' ? [] : read());
let now = $state(Date.now());

const time = (r) => new Date(r.at).getTime();
const text = (value) =>
	String(value ?? '')
		.trim()
		.slice(0, TEXT_LIMIT);

export const reminders = {
	get all() {
		return list.filter((r) => !r.done).toSorted((a, b) => time(a) - time(b));
	},
	get due() {
		return this.all.filter((r) => time(r) <= now);
	},
	get upcoming() {
		return this.all.filter((r) => time(r) > now);
	},
	forDeal(dealId) {
		return this.all.filter((r) => r.dealId === dealId);
	}
};

export function addReminder({ dealId = '', title, place = '', href = '', at }) {
	const when = new Date(at);
	if (!text(title) || Number.isNaN(when.getTime())) return null;
	const reminder = {
		id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
		dealId: text(dealId),
		title: text(title),
		place: text(place),
		href: text(href),
		at: when.toISOString(),
		done: false,
		alerted: false
	};
	list = [...list, reminder].slice(-MAX);
	write(list);
	askToNotify();
	return reminder;
}

function change(id, patch) {
	list = list.map((r) => (r.id === id ? { ...r, ...patch } : r));
	write(list);
}

export const completeReminder = (id) => change(id, { done: true });

export function removeReminder(id) {
	list = list.filter((r) => r.id !== id);
	write(list);
}

export function whenText(at, from = now) {
	const date = new Date(at);
	const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
	const days = Math.round((day(date) - day(new Date(from))) / 86400000);
	const clock = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
	if (days === 0) return `Today, ${clock}`;
	if (days === 1) return `Tomorrow, ${clock}`;
	if (days === -1) return `Yesterday, ${clock}`;
	return `${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${clock}`;
}

function askToNotify() {
	if (typeof Notification === 'undefined' || Notification.permission !== 'default') return;
	Notification.requestPermission().catch(() => {});
}

function alertDue() {
	now = Date.now();
	for (const r of list.filter((r) => !r.done && !r.alerted && time(r) <= now)) {
		change(r.id, { alerted: true });
		notify(`Reminder: ${r.title}`, { icon: 'bell', href: r.href || '/me/notifications' });
		if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
			try {
				new Notification('RealTalk reminder', {
					body: [r.title, r.place].filter(Boolean).join(' · ')
				});
			} catch {
				continue;
			}
		}
	}
}

let started = false;

export function startReminders() {
	if (started || typeof window === 'undefined') return;
	started = true;
	list = read();
	alertDue();
	setInterval(alertDue, CHECK_EVERY);
	window.addEventListener('storage', (event) => {
		if (event.key === KEY) list = read();
	});
}
