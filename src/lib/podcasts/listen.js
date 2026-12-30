export const SHOW_LINKS = {
	apple: 'https://podcasts.apple.com/us/podcast/the-david-greene-show/id1755485708',
	spotify: 'https://open.spotify.com/show/5Nu6kCJTVzM2x2WsujqBOZ',
	amazon:
		'https://music.amazon.com/podcasts/38472629-5549-4d49-8989-f3233b0dc439/the-david-greene-show'
};

export function listenLinks({ youtube = '', apple = '' } = {}) {
	return [
		{ id: 'apple', label: 'Apple Podcasts', href: apple || SHOW_LINKS.apple },
		{ id: 'spotify', label: 'Spotify', href: SHOW_LINKS.spotify },
		{ id: 'youtube', label: 'YouTube', href: youtube },
		{ id: 'amazon', label: 'Amazon Music', href: SHOW_LINKS.amazon }
	].filter((link) => link.href);
}

const pad = (n) => String(n).padStart(2, '0');

export function clock(seconds) {
	const hours = Math.floor(seconds / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);
	const rest = pad(seconds % 60);
	return hours ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

export const dateLabel = (iso) =>
	new Date(iso).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'America/New_York'
	});

export function calculatorHref(calculator, episodeId) {
	const params = new URLSearchParams({
		...calculator.values,
		from: 'episode',
		ep: episodeId
	});
	return `/analyze/${calculator.id}?${params}`;
}
