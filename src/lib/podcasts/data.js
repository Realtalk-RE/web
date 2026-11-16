// Podcasts from apps/server's GET /api/v1/podcasts: the shows (canvas N6 "Podcasts") and each
// show's newest episode, read from its RSS feed. Shaped for PodcastShow / PodcastEpisode.
import { cached } from '#lib/cache.js';

const dateLabel = (iso) =>
	iso
		? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
		: '';

/** One /api/v1/podcasts episode → PodcastEpisode's props (plus the audio to play). */
export function toEpisode(e) {
	return {
		id: e.id,
		showId: e.show_id,
		show: e.show,
		title: e.title,
		summary: e.summary || e.title,
		length: e.length,
		date: dateLabel(e.published_at),
		tone: e.tone,
		icon: e.icon,
		audioUrl: e.audio_url,
		link: e.link
	};
}

// listShows and latestEpisode run together on the page; one request serves both.
let pending = null;

function load() {
	pending ??= cached('podcasts:index', async () => {
		const res = await fetch('/api/v1/podcasts');
		if (!res.ok) throw new Error('Could not load podcasts.');
		return res.json();
	}).finally(() => (pending = null));
	return pending;
}

/** Every show (PodcastShow props), or [] when they can't load. */
export async function listShows() {
	try {
		const body = await load();
		return (body?.shows ?? []).map((s) => ({
			id: s.id,
			name: s.name,
			note: s.note,
			tone: s.tone,
			icon: s.icon
		}));
	} catch {
		return [];
	}
}

/** The newest episode across every show, or null when there is none yet. */
export async function latestEpisode() {
	try {
		const body = await load();
		return body?.latest ? toEpisode(body.latest) : null;
	} catch {
		return null;
	}
}
