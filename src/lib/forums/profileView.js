const DAY_MS = 86400000;
const AGES = [
	{ days: 365, word: 'year' },
	{ days: 30, word: 'month' },
	{ days: 7, word: 'week' },
	{ days: 1, word: 'day' }
];

export function reviewAge(iso, now = Date.now()) {
	const days = Math.floor((now - new Date(iso).getTime()) / DAY_MS);
	const age = AGES.find((a) => days >= a.days);
	if (!age) return 'Today';
	const count = Math.floor(days / age.days);
	return `${count} ${age.word}${count === 1 ? '' : 's'} ago`;
}

const toReviews = (list) =>
	(list ?? []).map((review) => ({
		id: review.id,
		name: review.name ?? '',
		avatarSrc: review.avatar_url ?? '',
		time: reviewAge(review.created_at),
		text: review.body ?? ''
	}));

export function toTrade(profile) {
	const business = profile.business;
	return {
		role: profile.role ?? '',
		market: profile.market ?? '',
		certifiedSince: profile.certified_since ?? '',
		helpsWith: profile.helps_with ?? [],
		rating: profile.rating ?? 0,
		reviews: toReviews(profile.reviews),
		business: business?.name
			? {
					name: business.name,
					about: business.about ?? '',
					rating: business.rating ?? 0,
					reviewCount: business.review_count ?? 0,
					reviews: toReviews(business.reviews)
				}
			: null
	};
}

const MEMBER_TABS = ['posts', 'replies', 'articles', 'doors', 'town', 'about'];
const LABELS = {
	helps: 'Helps with',
	business: 'Business',
	posts: 'Posts',
	replies: 'Replies',
	articles: 'Articles',
	doors: 'Doors',
	town: 'Town',
	about: 'About'
};

export function profileTabsFor(profile) {
	const helps = !!profile?.helpsWith?.length;
	const business = !!profile?.business;
	const ids =
		helps || business
			? [...(helps ? ['helps'] : []), ...(business ? ['business'] : []), 'posts', 'about']
			: MEMBER_TABS;
	return ids.map((id) => ({ id, label: LABELS[id], icon: '' }));
}

export function reviewSources(profile) {
	const { business } = profile;
	return [
		{
			id: 'person',
			label: profile.displayName || profile.handle,
			rating: profile.rating,
			reviews: profile.reviews
		},
		...(business
			? [
					{
						id: 'business',
						label: business.name,
						rating: business.rating,
						reviews: business.reviews
					}
				]
			: [])
	].filter((source) => source.reviews.length);
}

export function postsMatching(posts, words) {
	const needle = words.trim().toLowerCase();
	return needle ? posts.filter((post) => post.body.toLowerCase().includes(needle)) : posts;
}
