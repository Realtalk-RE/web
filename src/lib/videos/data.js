import { cached } from '#lib/cache.js';

export function toVideo(v) {
	return {
		image: v.thumbnail,
		imageAlt: v.title,
		title: v.title,
		description: v.description ?? '',
		duration: v.duration,
		href: v.url,
		embed: embedUrl(v.url)
	};
}

function youtubeId(url) {
	try {
		const parsed = new URL(url);
		if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1) || null;
		return (
			parsed.searchParams.get('v') ||
			parsed.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1] ||
			null
		);
	} catch {
		return null;
	}
}

export function embedUrl(url) {
	const id = youtubeId(url);
	if (!id) return null;
	const params = new URLSearchParams({
		autoplay: '1',
		mute: '1',
		loop: '1',
		playlist: id,
		playsinline: '1',
		rel: '0',
		modestbranding: '1'
	});
	return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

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
