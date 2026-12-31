import { report, request } from '#lib/forums/api.js';
import { cleanShare, newestFirst } from './model.js';

const pathTo = (handle) => `/me/conversations/${encodeURIComponent(handle)}`;

const toMessage = (raw) =>
	raw && {
		id: raw.id,
		mine: !!raw.mine,
		body: raw.body ?? '',
		share: cleanShare(raw.share),
		createdAt: raw.created_at
	};

const toChat = (raw) => ({
	person: {
		handle: raw.handle,
		displayName: raw.display_name ?? '',
		avatarSrc: raw.avatar_url ?? '',
		profession: raw.profession ?? ''
	},
	unread: Number(raw.unread) || 0,
	blocked: !!raw.blocked,
	last: toMessage(raw.last) ?? null
});

export async function listChats() {
	const data = await request('GET', '/me/conversations');
	return newestFirst((data.conversations ?? []).map(toChat));
}

export async function listMessages(handle) {
	const data = await request('GET', `${pathTo(handle)}/messages?limit=100`);
	return (data.messages ?? []).map(toMessage);
}

export async function sendMessage(to, { body, share }) {
	const data = await request('POST', `${pathTo(to.handle)}/messages`, { body, share });
	return toMessage(data.message);
}

export const markRead = (handle) => request('POST', `${pathTo(handle)}/read`);

export const setBlocked = (to, blocked) =>
	request(blocked ? 'PUT' : 'DELETE', `/me/blocks/${encodeURIComponent(to.handle)}`);

export const reportMember = report;
