// The channel's finished videos from apps/server's GET /api/v1/videos (the same YouTube
// check that drives the live banner), shaped like VideoRail's `videos` prop. Empty when the
// channel isn't configured or YouTube can't be reached, so the rail simply hides.
import { cached } from '#lib/cache.js';

/** One /api/v1/videos item → a VideoRail video. */
export function toVideo(v) {
	return {
		image: v.thumbnail,
		imageAlt: v.title,
		title: v.title,
		duration: v.duration,
		href: v.url
	};
}

/** The channel's latest videos, newest first, or [] when they can't load. */
export async function listVideos(limit = 6) {
	try {
		const body = await cached(`videos:latest:${limit}`, async () => {
			const res = await fetch(`/api/v1/videos?limit=${limit}`);
			if (!res.ok) throw new Error('Could not load videos.');
			return res.json();
		});
		return (body?.videos ?? []).map(toVideo);
	} catch {
		return [];
	}
}
