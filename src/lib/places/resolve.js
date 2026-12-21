import { coveredPlaces, placeFor, places } from './places.js';

const LETTER_OR_DIGIT = '[\\p{L}\\p{N}]';
const NOT_LETTER_OR_DIGIT = '[^\\p{L}\\p{N}]';
const TEXT_FIELDS = ['headline', 'dek', 'topicLabel', 'topic', 'title'];
const CODE_FIELDS = ['market', 'marketCode', 'code'];

const NOT_A_PLACE_WHEN_FOLLOWED_BY = {
	mobile: ['home', 'homes', 'app', 'apps']
};

const escapeTerm = (term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function termPattern(term) {
	const blockers = NOT_A_PLACE_WHEN_FOLLOWED_BY[term.toLowerCase()];
	const blocked = blockers ? `(?!\\s+(?:${blockers.join('|')})(?!${LETTER_OR_DIGIT}))` : '';
	return `${escapeTerm(term)}${blocked}`;
}

const wholeWord = (terms) =>
	new RegExp(
		`(?:^|${NOT_LETTER_OR_DIGIT})(?:${terms.map(termPattern).join('|')})(?!${LETTER_OR_DIGIT})`,
		'iu'
	);

const matchers = new Map();

function matcherFor(place) {
	if (!matchers.has(place.id)) matchers.set(place.id, wholeWord(place.mentions));
	return matchers.get(place.id);
}

export function mentionsWholeWord(text, terms) {
	if (!terms?.length) return false;
	return wholeWord(terms).test(String(text ?? ''));
}

export function placesIn(text) {
	const value = String(text ?? '');
	return coveredPlaces.filter((place) => matcherFor(place).test(value));
}

function placeFromField(item) {
	for (const field of CODE_FIELDS) {
		const raw = item[field];
		const place = placeFor(typeof raw === 'object' ? raw?.code : raw);
		if (place) return place;
	}
	return null;
}

const labelled = new Map(
	places.flatMap((place) => [
		[place.place.toLowerCase(), place],
		[`${place.city}, ${place.state}`.toLowerCase(), place]
	])
);

export function placeLabelled(label) {
	return (
		labelled.get(
			String(label ?? '')
				.trim()
				.toLowerCase()
		) ?? null
	);
}

export function placeOfContent(item) {
	if (!item) return [];
	const tagged = placeFromField(item);
	if (tagged) return [tagged];
	return placesIn(
		TEXT_FIELDS.map((field) => item[field])
			.filter(Boolean)
			.join(' ')
	);
}
