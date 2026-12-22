export const LOGO_SHOWS = [
	{ id: 'real-talk-real-estate', name: 'Real Talk Real Estate' },
	{ id: 'mortgage-monday', name: 'Mortgage Monday' },
	{ id: 'seeing-greene', name: 'Seeing Greene' },
	{ id: 'real-talking', name: 'Real Talking' },
	{ id: 'deal-deep-dives', name: 'Deal Deep Dives', titles: ['deal deep dive'] },
	{ id: 'real-talk-realtor', name: 'Real Talk Realtor' },
	{ id: 'finance-friday', name: 'Finance Friday' },
	{ id: 'short-term-talk', name: 'Short Term Talk' },
	{ id: 'the-cre-show', name: 'The CRE Show', titles: ['cre show', 'real cre'] }
].map((show) => ({ ...show, logo: `/shows/${show.id}.webp` }));

export const logoShow = (id) => LOGO_SHOWS.find((show) => show.id === id) ?? null;

export function episodesNamed(show, episodes) {
	const names = show.titles ?? [show.name.toLowerCase()];
	return episodes.filter((episode) => {
		const title = String(episode.title ?? '').toLowerCase();
		return names.some((name) => title.includes(name));
	});
}
