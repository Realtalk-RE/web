const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export function videoIdFromLink(link) {
	try {
		const url = new URL(link);
		const candidate =
			url.hostname === 'youtu.be'
				? url.pathname.slice(1)
				: (url.searchParams.get('v') ?? url.pathname.split('/').filter(Boolean).at(-1));
		return VIDEO_ID.test(candidate ?? '') ? candidate : '';
	} catch {
		return '';
	}
}

const words = (text) =>
	new Set(
		String(text ?? '')
			.toLowerCase()
			.split(/[^a-z0-9]+/)
			.filter((w) => w.length > 3)
	);

export function relatedArticles(episode, articles, count = 3) {
	const wanted = words(`${episode.title} ${episode.summary}`);
	const scored = articles
		.map((article) => {
			const text = words(`${article.headline} ${article.dek} ${article.topicLabel}`);
			return { article, score: [...text].filter((w) => wanted.has(w)).length };
		})
		.filter((entry) => entry.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, count)
		.map((entry) => entry.article);
	return scored.length
		? { items: scored, matched: true }
		: { items: articles.slice(0, count), matched: false };
}
