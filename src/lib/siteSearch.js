const MAX_RESULTS = 8;
const SUGGESTION_COUNT = 6;

const NAME_STARTS_WITH_QUERY = 4;
const NAME_WORD_STARTS_WITH_TERM = 2;
const TERM_FOUND = 1;

function normalize(text) {
	return String(text ?? '')
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
}

export function searchEntry({ name, note = '', kind, icon, href, keywords = [] }) {
	return {
		name,
		note,
		kind,
		icon,
		href,
		normalizedName: normalize(name),
		haystack: normalize([name, note, kind, ...keywords].join(' '))
	};
}

function scoreEntry(entry, phrase, terms) {
	if (!terms.every((term) => entry.haystack.includes(term))) return 0;
	let score = entry.normalizedName.startsWith(phrase) ? NAME_STARTS_WITH_QUERY : 0;
	const nameWords = entry.normalizedName.split(' ');
	for (const term of terms) {
		score += nameWords.some((word) => word.startsWith(term))
			? NAME_WORD_STARTS_WITH_TERM
			: TERM_FOUND;
	}
	return score;
}

function withoutDuplicateHrefs(entries) {
	const seen = new Set();
	return entries.filter((entry) => !seen.has(entry.href) && seen.add(entry.href));
}

function toResult({ name, note, kind, icon, href }) {
	return { name, note, kind, icon, href };
}

export function searchSite(query, entries, suggestions = entries) {
	const phrase = normalize(query);
	if (!phrase) return withoutDuplicateHrefs(suggestions).slice(0, SUGGESTION_COUNT).map(toResult);
	const terms = phrase.split(' ');
	return withoutDuplicateHrefs(
		entries
			.map((entry, order) => ({ entry, order, score: scoreEntry(entry, phrase, terms) }))
			.filter(({ score }) => score > 0)
			.sort((a, b) => b.score - a.score || a.order - b.order)
			.map(({ entry }) => entry)
	)
		.slice(0, MAX_RESULTS)
		.map(toResult);
}
