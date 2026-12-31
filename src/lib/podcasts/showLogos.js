export const SHOWS = [
	{ id: 'real-talking', name: 'Real Talking', logo: '/shows/real-talking-white.webp' },
	{ id: 'david-greene-show', name: 'The David Greene Show' },
	{
		id: 'real-talk-real-estate',
		name: 'Real Talk Real Estate',
		logo: '/shows/real-talk-real-estate-white.webp',
		brand: true
	},
	{ id: 'mortgage-monday', name: 'Mortgage Monday', logo: '/shows/mortgage-monday-white.webp' },
	{ id: 'finance-friday', name: 'Finance Friday', logo: '/shows/finance-friday-white.webp' },
	{ id: 'seeing-greene', name: 'Seeing Greene', logo: '/shows/seeing-greene-white.webp' },
	{
		id: 'deal-deep-dives',
		name: 'Deal Deep Dives',
		logo: '/shows/deal-deep-dives-white.webp',
		titles: ['deal deep dive']
	},
	{
		id: 'real-talk-realtor',
		name: 'Real Talk Realtor',
		logo: '/shows/real-talk-realtor-white.webp'
	},
	{ id: 'short-term-talk', name: 'Short Term Talk', logo: '/shows/short-term-talk-white.webp' },
	{
		id: 'the-cre-show',
		name: 'The CRE Show',
		logo: '/shows/the-cre-show-white.webp',
		titles: ['cre show', 'real cre']
	}
];

export const LOGO_SHOWS = SHOWS.filter((show) => show.logo && !show.brand);

export const BRAND_LOGO = SHOWS.find((show) => show.brand);

export const logoShow = (id) => SHOWS.find((show) => show.id === id) ?? null;

export function episodesNamed(show, episodes) {
	const names = show.titles ?? [show.name.toLowerCase()];
	return episodes.filter((episode) => {
		const title = String(episode.title ?? '').toLowerCase();
		return names.some((name) => title.includes(name));
	});
}
