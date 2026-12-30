import { notify } from '#lib/toast/toast.svelte.js';
import { getDeal, onDealChange } from './deals.js';
import { mergeReminders } from './reminderSync.js';

const KEY = 'rt_reminders';
const FINISHED_KEY = 'rt_reminders_finished';
const MAX = 200;
const TEXT_LIMIT = 300;
const CHECK_EVERY = 30000;

function readList(key) {
	try {
		const stored = JSON.parse(localStorage.getItem(key) ?? '[]');
		return Array.isArray(stored) ? stored : [];
	} catch {
		return [];
	}
}

const read = () =>
	readList(KEY)
		.filter((r) => r && typeof r.id === 'string' && typeof r.at === 'string' && !r.done)
		.map((r) => ({ ...r, dirty: r.dirty ?? !r.synced, synced: !!r.synced }));

const readFinished = () => readList(FINISHED_KEY).filter((id) => typeof id === 'string');

function store(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		return;
	}
}

const stored = typeof localStorage !== 'undefined';
let list = $state(stored ? read() : []);
let finished = $state(stored ? readFinished() : []);
let now = $state(Date.now());

const time = (r) => new Date(r.at).getTime();
const text = (value) =>
	String(value ?? '')
		.trim()
		.slice(0, TEXT_LIMIT);

function write(next) {
	list = next;
	store(KEY, next);
}

function writeFinished(next) {
	finished = next.slice(-MAX);
	store(FINISHED_KEY, finished);
}

export const reminders = {
	get all() {
		return list.toSorted((a, b) => time(a) - time(b));
	},
	get due() {
		return this.all.filter((r) => time(r) <= now);
	},
	get upcoming() {
		return this.all.filter((r) => time(r) > now);
	},
	get unsaved() {
		return list.filter((r) => r.dirty);
	},
	get finished() {
		return finished;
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
		alerted: false,
		dirty: true,
		synced: false
	};
	write([...list, reminder].slice(-MAX));
	askToNotify();
	return reminder;
}

const change = (id, patch) => write(list.map((r) => (r.id === id ? { ...r, ...patch } : r)));

export function completeReminder(id) {
	if (!list.some((r) => r.id === id)) return;
	writeFinished([...finished, id]);
	write(list.filter((r) => r.id !== id));
}

export const markSaved = (id) => change(id, { dirty: false, synced: true });

export const markRefused = (id) => change(id, { dirty: false });

export const forgetFinished = (id) => writeFinished(finished.filter((other) => other !== id));

export const takeRemote = (remote) => write(mergeReminders(list, remote, finished));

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
	for (const r of list.filter((r) => !r.alerted && time(r) <= now)) {
		change(r.id, { alerted: true });
		notify(`Reminder: ${r.title}`, {
			icon: 'bell',
			href: r.href || '/watchlist',
			actionLabel: 'Open'
		});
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

function finishForDeal(dealId) {
	const own = reminders.forDeal(dealId);
	if (!own.length || getDeal(dealId)) return;
	own.forEach((r) => completeReminder(r.id));
}

let started = false;

export function startReminders() {
	if (started || typeof window === 'undefined') return;
	started = true;
	list = read();
	finished = readFinished();
	alertDue();
	setInterval(alertDue, CHECK_EVERY);
	onDealChange(finishForDeal);
	window.addEventListener('storage', (event) => {
		if (event.key === KEY) list = read();
		if (event.key === FINISHED_KEY) finished = readFinished();
	});
}
