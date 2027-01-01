import { dev } from '$app/environment';
import { featureOn } from '#lib/features.js';
import * as live from './api.js';
import * as sample from './sample.js';
import { unreadIn } from './model.js';

export const SAMPLE = !featureOn('messages') && dev;
export const MESSAGING = featureOn('messages') || SAMPLE;

const CHECK_EVERY_MS = 120000;
const source = SAMPLE ? sample : live;

const box = $state({ chats: [], status: 'loading' });

export const messages = {
	get chats() {
		return box.chats;
	},
	get status() {
		return box.status;
	},
	get unread() {
		return unreadIn(box.chats);
	}
};

export const chatWith = (handle) => box.chats.find((chat) => chat.person.handle === handle) ?? null;

export async function loadChats() {
	try {
		box.chats = await source.listChats();
		box.status = 'ready';
	} catch {
		if (box.status !== 'ready') box.status = 'error';
	}
}

export const listMessages = (handle) => source.listMessages(handle);

export async function sendMessage(person, draft) {
	const sent = await source.sendMessage(person, draft);
	loadChats();
	return sent;
}

export async function markRead(handle) {
	const chat = chatWith(handle);
	if (!chat?.unread) return;
	chat.unread = 0;
	await source.markRead(handle);
}

export async function setBlocked(person, blocked) {
	await source.setBlocked(person, blocked);
	await loadChats();
}

export const reportMember = (details) => source.reportMember(details);

export function watchMessages() {
	const check = () => {
		if (!document.hidden) loadChats();
	};
	check();
	const timer = setInterval(check, CHECK_EVERY_MS);
	return () => {
		clearInterval(timer);
		box.chats = [];
		box.status = 'loading';
	};
}
