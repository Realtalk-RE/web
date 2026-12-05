import { cached } from '#lib/cache.js';
import { videoIdFromLink } from '#lib/podcasts/youtube.js';

export const ALL_EPISODES = 'all';

const dateLabel = (iso) =>
	iso
		? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
		: '';

/** @param {any} e */
export function toEpisode(e) {
	return {
		id: e.id,
		showId: e.show_id,
		show: e.show,
		title: e.title,
		summary: e.summary,
		duration: e.length,
		date: dateLabel(e.published_at),
		publishedAt: e.published_at ?? '',
		image: e.thumbnail,
		href: e.link,
		videoId: videoIdFromLink(e.link) || (e.id && /^[A-Za-z0-9_-]{11}$/.test(e.id) ? e.id : '')
	};
}

/** @returns {Promise<{ id: string, name: string, note: string }[]>} */
export async function listShows() {
	try {
		const body = await cached('podcasts:index', async () => {
			const res = await fetch('/api/v1/podcasts');
			if (!res.ok) throw new Error('Could not load podcasts.');
			return res.json();
		});
		return (body?.shows ?? []).map((/** @type {any} */ s) => ({
			id: s.id,
			name: s.name,
			note: s.note
		}));
	} catch {
		return [];
	}
}

/** @param {string} showId */
export async function listEpisodes(showId, limit = 200) {
	const body = await cached(`podcasts:episodes:${showId}:${limit}`, async () => {
		const res = await fetch(
			`/api/v1/podcasts/${encodeURIComponent(showId)}/episodes?limit=${limit}`
		);
		if (!res.ok) throw new Error('Could not load episodes.');
		return res.json();
	});
	return (body?.episodes ?? []).map(toEpisode);
}

export async function latestEpisodeClip() {
	try {
		const [episode] = await listEpisodes(ALL_EPISODES, 1);
		if (!episode?.image) return null;
		return {
			image: episode.image,
			imageAlt: episode.title,
			title: episode.title,
			duration: episode.duration,
			href: `/podcasts/${episode.id}`
		};
	} catch {
		return null;
	}
}
