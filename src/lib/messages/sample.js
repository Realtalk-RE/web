import { newestFirst } from './model.js';

const KEY = 'rt_sample_messages';
const HOUR = 3600000;
const ago = (hours) => new Date(Date.now() - hours * HOUR).toISOString();
const message = (id, mine, hours, body, share = null) => ({
	id,
	mine,
	body,
	share,
	createdAt: ago(hours)
});
const person = (handle, displayName, profession = '') => ({
	handle,
	displayName,
	avatarSrc: '',
	profession
});

const starting = () => [
	{
		person: person('sample_agent', 'Sample Agent', 'agent'),
		unread: 1,
		blocked: false,
		messages: [
			message('a1', true, 27, 'Hi! Do you help people buy small multifamily?'),
			message('a2', false, 26, 'I do. This is a sample chat, so you can see how it looks.'),
			message('a3', false, 2, 'Here is one worth a look.', {
				kind: 'deal',
				title: 'Sample duplex',
				sub: '$300,000',
				value: 'Cash flow $210/mo',
				image: '',
				href: ''
			})
		]
	},
	{
		person: person('sample_lender', 'Sample Loan Officer', 'lender'),
		unread: 0,
		blocked: false,
		messages: [
			message('l1', false, 52, 'Sample message: what are you hoping to buy next?'),
			message('l2', true, 51, 'A house hack, probably early next year.')
		]
	},
	{
		person: person('sample_member', 'Sample Member'),
		unread: 0,
		blocked: false,
		messages: [message('m1', false, 120, 'Sample message: thanks for the tip on that repair.')]
	}
];

let chats = null;

function all() {
	if (chats) return chats;
	try {
		chats = JSON.parse(sessionStorage.getItem(KEY)) ?? starting();
	} catch {
		chats = starting();
	}
	return chats;
}

function keep() {
	try {
		sessionStorage.setItem(KEY, JSON.stringify(chats));
	} catch {
		return;
	}
}

const find = (handle) => all().find((chat) => chat.person.handle === handle);

const summary = ({ messages, ...chat }) => ({ ...chat, last: messages.at(-1) ?? null });

export const listChats = async () => newestFirst(all().map(summary));

export const listMessages = async (handle) => [...(find(handle)?.messages ?? [])];

export async function sendMessage(to, { body, share }) {
	let chat = find(to.handle);
	if (!chat) {
		chat = { person: { ...to }, unread: 0, blocked: false, messages: [] };
		chats.push(chat);
	}
	const sent = message(`mine-${Date.now()}`, true, 0, body, share);
	chat.messages.push(sent);
	keep();
	return sent;
}

export async function markRead(handle) {
	const chat = find(handle);
	if (chat) chat.unread = 0;
	keep();
}

export async function setBlocked(to, blocked) {
	const chat = find(to.handle);
	if (chat) chat.blocked = blocked;
	else chats.push({ person: { ...to }, unread: 0, blocked, messages: [] });
	keep();
}

export const reportMember = async () => {};
