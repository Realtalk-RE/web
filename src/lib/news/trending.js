import { cached } from '#lib/cache.js';
import { featureOn } from '#lib/features.js';
import { slugFor } from '#lib/articles.js';

export function toTrendingTopic(t) {
	const stories = (t.articles ?? []).map((a) => ({
		id: a.id,
		headline: a.headline,
		href: `/news/${a.slug ?? slugFor(a.headline, a.id)}`
	}));
	return {
		id: t.id,
		label: t.label,
		why: t.why ?? '',
		question: t.question ?? '',
		stories,
		comments: Number(t.post_count ?? 0),
		threadHref: t.thread_id
			? `/forums/${t.thread_id}`
			: stories[0]
				? `${stories[0].href}#discussion`
				: '/forums',
		updatedAt: t.updated_at ?? ''
	};
}

export async function listTrending(limit = 5) {
	if (!featureOn('trending')) return [];
	try {
		const body = await cached(`news:trending:${limit}`, async () => {
			const res = await fetch(`/api/v1/news/trending?limit=${limit}`);
			if (!res.ok) throw new Error('Could not load trending topics.');
			return res.json();
		});
		return (body?.topics ?? []).map(toTrendingTopic);
	} catch {
		return [];
	}
}
