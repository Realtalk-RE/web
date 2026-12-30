const TITLE_CHARS = 70;
const DESCRIPTION_CHARS = 160;
const SHORTEST_QUESTION = 12;
const LINK = /https?:\/\/\S+/g;
const SENTENCE = /[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]*/g;

const plain = (text) =>
	String(text ?? '')
		.replace(LINK, ' ')
		.replace(/\s+/g, ' ')
		.trim();

export function clip(text, limit) {
	if (text.length <= limit) return text;
	const cut = text.slice(0, limit);
	const space = cut.lastIndexOf(' ');
	return `${(space > limit / 2 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '')}…`;
}

export function threadTitle(post) {
	const sentences = (plain(post.body).match(SENTENCE) ?? []).map((s) => s.trim()).filter(Boolean);
	const question = sentences.find((s) => s.endsWith('?') && s.length >= SHORTEST_QUESTION);
	const line = question ?? sentences[0];
	return line ? clip(line, TITLE_CHARS) : `Post by ${post.handle}`;
}

export const threadDescription = (post) =>
	clip(plain(post.body), DESCRIPTION_CHARS) || `A post by ${post.handle} on RealTalk.`;

export const worthIndexing = (post) => !post.parentId && !post.articleId && post.comments > 0;
