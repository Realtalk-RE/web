export const CONTENT_CYCLE = ['story', 'post', 'story', 'post', 'video'];
export const TOOL_CARD_EVERY = 9;

const KINDS = ['story', 'post', 'video'];

const keyOf = (kind, data, repeat) => `${kind}:${data.id}${repeat ? `:${repeat}` : ''}`;

export function mixFeed({
	stories = [],
	posts = [],
	videos = [],
	toolCards = [],
	pinned = []
} = {}) {
	const queues = { story: [...stories], post: [...posts], video: [...videos] };
	const mixed = [];
	let turn = 0;
	let content = 0;
	let toolCard = 0;

	while (KINDS.some((kind) => queues[kind].length)) {
		const wanted = CONTENT_CYCLE[turn % CONTENT_CYCLE.length];
		turn += 1;
		const kind = queues[wanted].length ? wanted : KINDS.find((k) => queues[k].length);
		const data = queues[kind].shift();
		mixed.push({ key: keyOf(kind, data), kind, data });
		content += 1;
		if (toolCards.length && content % TOOL_CARD_EVERY === 0) {
			const card = toolCards[toolCard % toolCards.length];
			const repeat = Math.floor(toolCard / toolCards.length);
			mixed.push({ key: keyOf('tool', card, repeat), kind: 'tool', data: card });
			toolCard += 1;
		}
	}

	for (const { at, kind, data } of pinned) {
		mixed.splice(Math.min(at, mixed.length), 0, { key: keyOf(kind, data), kind, data });
	}
	return mixed;
}
