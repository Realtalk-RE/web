export const FORUM_GROUPS = [
	{
		id: 'start',
		icon: 'graduation-cap',
		title: 'Getting started',
		forums: [
			{
				id: 'general',
				icon: 'help',
				label: 'New investor questions',
				blurb: 'Ask anything. No question is too basic.'
			},
			{
				id: 'financing',
				icon: 'currency-dollar',
				label: 'Financing and lending',
				blurb: 'Loans, rates, down payments and finding a lender.'
			},
			{
				id: 'ask-seeing-greene',
				icon: 'mic',
				label: 'Ask David',
				blurb: 'Questions for David to answer on Seeing Greene.'
			}
		]
	},
	{
		id: 'strategies',
		icon: 'layers',
		title: 'Strategies',
		forums: [
			{
				id: 'house-hacking',
				icon: 'house-split',
				label: 'House hacking',
				blurb: 'Live in one unit or room and rent out the rest.'
			},
			{
				id: 'brrrr',
				icon: 'refresh',
				label: 'BRRRR',
				blurb: 'Buy, rehab, rent, refinance and repeat.'
			},
			{
				id: 'long-distance',
				icon: 'map',
				label: 'Long-distance investing',
				blurb: 'Buying and running rentals in another city.'
			},
			{
				id: 'short-and-mid-term-rentals',
				icon: 'calendar',
				label: 'Short-term and mid-term rentals',
				blurb: 'Vacation, furnished and travel-nurse rentals.'
			},
			{
				id: 'multifamily-and-commercial',
				icon: 'grid',
				label: 'Multifamily and commercial',
				blurb: 'Duplexes up to apartment buildings, plus commercial.'
			},
			{
				id: 'flips-and-fixers',
				icon: 'wrench',
				label: 'Flips and fixers',
				blurb: 'Buying, fixing and selling, and big rehabs.'
			},
			{
				id: 'land-and-new-builds',
				icon: 'pin',
				label: 'Land and new builds',
				blurb: 'Lots, building and new construction.'
			}
		]
	},
	{
		id: 'running',
		icon: 'key',
		title: 'Running rentals',
		forums: [
			{
				id: 'tenants-and-leases',
				icon: 'people',
				label: 'Tenants and leases',
				blurb: 'Screening, leases, collecting rent and move-outs.'
			},
			{
				id: 'property-management',
				icon: 'briefcase',
				label: 'Property management',
				blurb: 'Managing it yourself or hiring a manager.'
			},
			{
				id: 'contractor-bids',
				icon: 'receipt',
				label: 'Repairs and contractor bids',
				blurb: 'Post a bid and ask if the price is fair.'
			}
		]
	},
	{
		id: 'money',
		icon: 'bank',
		title: 'Money and legal',
		forums: [
			{
				id: 'taxes',
				icon: 'percent',
				label: 'Taxes',
				blurb: 'Depreciation, write-offs, 1031 exchanges and tax pros.'
			},
			{
				id: 'legal-and-insurance',
				icon: 'shield',
				label: 'Legal, LLCs and insurance',
				blurb: 'Entities, contracts, liability and coverage.'
			}
		]
	},
	{
		id: 'deals',
		icon: 'tag',
		title: 'Deals',
		forums: [
			{
				id: 'analyze-my-deal',
				icon: 'calculator',
				label: 'Review my deal',
				blurb: 'Post your numbers and let investors vote: would you buy it?'
			},
			{
				id: 'just-closed',
				icon: 'check',
				label: 'Just closed',
				blurb: 'Share a deal you closed and what you learned.'
			},
			{
				id: 'partners-wanted',
				icon: 'chat',
				label: 'Deals and partners wanted',
				blurb: 'Deals for sale, and partners or money wanted.'
			}
		]
	}
];

export const FORUMS = FORUM_GROUPS.flatMap((group) =>
	group.forums.map((forum) => ({ ...forum, group: group.id }))
);

const BY_ID = new Map(FORUMS.map((forum) => [forum.id, forum]));

export const PROPERTY_TYPES = ['single-family', 'multifamily', 'short-term', 'fixers', 'land'];

const FROM_PROPERTY_TYPE = {
	'single-family': 'general',
	multifamily: 'multifamily-and-commercial',
	'short-term': 'short-and-mid-term-rentals',
	fixers: 'flips-and-fixers',
	land: 'land-and-new-builds'
};

const TO_PROPERTY_TYPE = Object.fromEntries(
	Object.entries(FROM_PROPERTY_TYPE)
		.filter(([, forum]) => forum !== 'general')
		.map(([type, forum]) => [forum, type])
);

export function serverCategory(forumId, propertyType = '') {
	if (TO_PROPERTY_TYPE[forumId]) return TO_PROPERTY_TYPE[forumId];
	return PROPERTY_TYPES.includes(propertyType) ? propertyType : 'single-family';
}

export const forumById = (id) => BY_ID.get(id) ?? null;

export function forumOf(post) {
	const category = post?.category ?? '';
	if (BY_ID.has(category)) return category;
	if (post?.embed?.kind === 'calculation') return 'analyze-my-deal';
	return FROM_PROPERTY_TYPE[category] ?? 'general';
}

export function forumStats(posts) {
	const stats = Object.fromEntries(FORUMS.map((forum) => [forum.id, { count: 0, latest: '' }]));
	for (const post of posts) {
		const entry = stats[forumOf(post)];
		entry.count += 1;
		if (post.createdAt && post.createdAt > entry.latest) entry.latest = post.createdAt;
	}
	return stats;
}
