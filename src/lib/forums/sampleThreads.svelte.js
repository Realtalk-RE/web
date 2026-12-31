import { AI_AVATAR, AI_HANDLE, sampleAnswer } from './realtalkAi.js';
import { sampleReplies } from './mockFeed.js';

const AI_THINKS_MS = 1400;

const added = $state({ replies: {}, thinking: {} });
let made = 0;

const blank = {
	articleId: '',
	avatarSrc: '',
	category: '',
	cityLabel: '',
	sentiment: '',
	sentimentLabel: '',
	edited: false,
	likes: 0,
	bulls: 0,
	bears: 0,
	myReaction: '',
	comments: 0,
	reposts: 0,
	reposted: false,
	shares: 0,
	mine: false,
	embed: null,
	poll: null,
	mock: true
};

function add(post, fields) {
	made += 1;
	const reply = {
		...blank,
		id: `sample-reply-${made}`,
		parentId: post.id,
		createdAt: new Date().toISOString(),
		...fields
	};
	added.replies[post.id] = [...(added.replies[post.id] ?? []), reply];
	return reply;
}

export const addedTo = (post) => added.replies[post.id] ?? [];

export const threadOf = (post) => [...addedTo(post), ...sampleReplies(post)];

export const isThinking = (id) => !!added.thinking[id];

export const replyToSample = (post, { body, handle, avatarSrc }) =>
	add(post, { body, handle, avatarSrc });

export async function answerSample(post) {
	added.thinking[post.id] = true;
	await new Promise((resolve) => setTimeout(resolve, AI_THINKS_MS));
	added.thinking[post.id] = false;
	return add(post, { body: sampleAnswer(post), handle: AI_HANDLE, avatarSrc: AI_AVATAR });
}
