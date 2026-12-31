export const AI_HANDLE = 'realtalkAI';
export const AI_MENTION = `@${AI_HANDLE}`;
export const AI_AVATAR = '/icon-192.png';
export const AI_DRAFT = `${AI_MENTION} `;

export const isAi = (post) => post.handle === AI_HANDLE;

export const asksAi = (text) =>
	new RegExp(`(^|[^\\w@/.])${AI_MENTION}(?!\\w)`, 'i').test(String(text ?? ''));

export const withAiMention = (draft) =>
	asksAi(draft) ? draft : `${AI_DRAFT}${String(draft ?? '').trimStart()}`;

const CHECKS = {
	deal: 'Start with what is left each month after the loan, taxes, insurance, repairs and empty months. Then run it again with rent 10% lower. If it still pays you, the price is close. If not, lower your offer until it does.',
	'single-family':
		'Check three things first: what the taxes will be after the sale, what insurance will cost you, and rent from two local property managers. Then set aside money for repairs and empty months before you count any profit.',
	multifamily:
		'Price it on the rents being paid today. Ask for 12 months of rent records, who pays each utility, and the age of the roof, plumbing and electric. Treat higher rents later as a bonus.',
	'short-term':
		'Look at your slowest three months first. If those cover the bills, you have room to try things. Check the local rental rules too, and run the numbers as a long-term rental so you have a backup plan.',
	fixers:
		'Get three written quotes that split labor from materials, then add 15% to 20% for surprises. Pay as each part gets finished, never all up front. If the deal only works with no surprises, the price is too high.',
	land: 'Before you offer, check four things: road access, water, power and what the zoning lets you build. Ask the county for each one by parcel number. Any one of them can change the price.'
};

export function sampleAnswer(post) {
	if (post.embed || post.poll) return CHECKS.deal;
	return CHECKS[post.category] ?? CHECKS['single-family'];
}
