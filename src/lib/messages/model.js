export const MESSAGE_LIMIT = 2000;

const time = (value) => new Date(value ?? 0).getTime() || 0;

export const messagesHref = (handle = '') =>
	handle ? `/messages/${encodeURIComponent(handle)}` : '/messages';

export const helloHref = (handle) => `${messagesHref(handle)}?hello=1`;

export const greetingFor = (person) =>
	`Hi ${person.displayName.split(' ')[0] || person.handle}, welcome to RealTalk! What are you working on?`;

export function shareFromDeal(deal) {
	const price = Number(deal.numbers?.price) || 0;
	const href = String(deal.href ?? '');
	return {
		kind: 'deal',
		title: deal.title,
		sub: price ? `$${Math.round(price).toLocaleString('en-US')}` : '',
		value: deal.value ? [deal.valueLabel, deal.value].filter(Boolean).join(' ') : '',
		image: deal.image ?? '',
		href: /^\/analyze\//.test(href) ? withoutDealId(href) : ''
	};
}

function withoutDealId(href) {
	const [path, query = ''] = href.split('?');
	const params = new URLSearchParams(query);
	params.delete('deal');
	const kept = params.toString();
	return kept ? `${path}?${kept}` : path;
}

export function cleanShare(raw) {
	if (raw?.kind !== 'deal' || typeof raw.title !== 'string' || !raw.title) return null;
	const words = (value) => (typeof value === 'string' ? value : '');
	return {
		kind: 'deal',
		title: raw.title,
		sub: words(raw.sub),
		value: words(raw.value),
		image: /^https?:\/\//.test(words(raw.image)) ? raw.image : '',
		href: /^\/analyze\/[^\\]*$/.test(words(raw.href)) ? raw.href : ''
	};
}

export function messageProblem({ body = '', share = null }) {
	const text = body.trim();
	if (!text && !share) return 'Write a message first.';
	if ([...text].length > MESSAGE_LIMIT)
		return `Messages can be ${MESSAGE_LIMIT.toLocaleString('en-US')} characters at most.`;
	return '';
}

export function previewOf(last) {
	if (!last) return 'No messages yet';
	const words = last.body || (last.share ? `Deal: ${last.share.title}` : '');
	return last.mine ? `You: ${words}` : words;
}

export const newestFirst = (chats) =>
	chats.toSorted((a, b) => time(b.last?.createdAt) - time(a.last?.createdAt));

export const unreadIn = (chats) =>
	chats.reduce((total, chat) => total + (chat.blocked ? 0 : chat.unread), 0);

export const matching = (chats, query) => {
	const words = query.trim().toLowerCase().replace(/^@/, '');
	return words
		? chats.filter(({ person }) =>
				`${person.displayName} ${person.handle}`.toLowerCase().includes(words)
			)
		: chats;
};
