const TITLE_CHARS = 90;

export function savedTitle(post) {
	const words = (post.body ?? '').replace(/\s+/g, ' ').trim();
	if (!words) return `Post by ${post.handle}`;
	return words.length > TITLE_CHARS ? `${words.slice(0, TITLE_CHARS).trimEnd()}…` : words;
}
