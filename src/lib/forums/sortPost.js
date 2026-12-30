import { forumFor } from '#lib/calculators/reviewDeal.js';

const TOPICS = [
	{
		type: 'short-term',
		words: [
			/\bairbnbs?\b/gi,
			/\bvrbos?\b/gi,
			/\bSTRs?\b/g,
			/\bMTRs?\b/g,
			/\b(short|mid|medium)[- ]term (rentals?|lets?|renters?|guests?|stays?)\b/gi,
			/\bvacation (rentals?|homes?)\b/gi,
			/\bfurnished (rentals?|finder)\b/gi,
			/\btravel(l?ing)? nurses?\b/gi,
			/\bnightly rates?\b/gi
		]
	},
	{
		type: 'fixers',
		words: [
			/\bfix(ed|ing)?[- ](and|&|n)[- ]flip(s|ped|ping)?\b/gi,
			/\bfixer([- ]upper)?s?\b/gi,
			/\bhouse[- ]flip(s|per|pers|ping)?\b/gi,
			/(?<!\bland )\bflip(ped|ping|pers?)?\b(?! (side|phone|out|through))/gi,
			/\brehab(s|bed|bing)?\b/gi,
			/\brenovat(e|ed|es|ing|ions?)\b/gi,
			/\bbrrrr?s?\b/gi,
			/\bARV\b/g,
			/\bafter[- ]repair value\b/gi,
			/\bgut(ted|ting)? (job|reno|rehab|the|it)\b/gi,
			/\bneeds? (a lot of |some |major )?(work|repairs)\b/gi
		]
	},
	{
		type: 'land',
		words: [
			/\b(vacant|raw|empty|buildable|infill|unimproved) (land|lots?)\b/gi,
			/\b(piece|plot|parcel|acres?) of land\b/gi,
			/\b(buy|buying|bought|sell|selling|sold|own|the|this) land\b/gi,
			/\bland (deals?|loans?|investing|investors?|flip(s|ping)?)\b/gi,
			/\b\d+(\.\d+)?[- ]acres?\b/gi,
			/\bacreage\b/gi,
			/\bnew (construction|builds?)\b/gi,
			/\bground[- ]up\b/gi,
			/\b(re)?zoning\b/gi
		]
	},
	{
		type: 'multifamily',
		words: [
			/\b(du|tri|four|quad|six|eight)plex(es)?\b/gi,
			/\b\d+[- ]?plex(es)?\b/gi,
			/\bmulti[- ]?famil(y|ies)\b/gi,
			/\b([2-9]|\d{2,3})[- ]units?\b/gi,
			/\b(two|three|four|five|six|eight|ten)[- ]units?\b/gi,
			/\bapartment (buildings?|complex(es)?)\b/gi,
			/\bcommercial (property|properties|buildings?|real estate|space|loans?)\b/gi,
			/\b(mixed[- ]use|triple[- ]net|NNN)\b/gi,
			/\bhouse[- ]?hack(s|ed|ing|er|ers)?\b/gi
		]
	}
];
const HOW_ITS_RUN = ['short-term', 'fixers'];
const WHAT_IT_IS = ['land', 'multifamily'];
const FALLBACK = 'single-family';

function mentions(text) {
	return Object.fromEntries(
		TOPICS.map(({ type, words }) => [
			type,
			words.reduce((sum, word) => sum + (text.match(word)?.length ?? 0), 0)
		])
	);
}

function most(counts, types) {
	const best = types.reduce((a, b) => (counts[b] > counts[a] ? b : a));
	return counts[best] ? best : '';
}

function buildingType({ propertyType, units } = {}) {
	if (propertyType === 'Land') return 'land';
	if (propertyType === 'Multi-Family' || units > 1) return 'multifamily';
	return '';
}

export function sortPost({ body = '', thread = [], poll = null, listing, calculator = '' } = {}) {
	const counts = mentions([body, ...thread, ...(poll?.options ?? [])].join('\n'));
	const building = buildingType(listing ?? {});
	return (
		most(counts, HOW_ITS_RUN) ||
		building ||
		most(counts, WHAT_IT_IS) ||
		(calculator ? forumFor(calculator) : FALLBACK)
	);
}
