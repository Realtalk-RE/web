const MENTION = /(^|[^\w@/.])@(\w{2,30})(?!\w|@|\.\w)/g;

export function splitMentions(text) {
	const parts = [];
	let from = 0;
	for (const match of String(text ?? '').matchAll(MENTION)) {
		const at = match.index + match[1].length;
		if (at > from) parts.push({ at: from, text: text.slice(from, at) });
		parts.push({ at, text: `@${match[2]}`, handle: match[2].toLowerCase() });
		from = at + match[2].length + 1;
	}
	if (from < (text?.length ?? 0)) parts.push({ at: from, text: text.slice(from) });
	return parts;
}
