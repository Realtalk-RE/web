export const parsedFields = [
	'price',
	'rehab',
	'arv',
	'rent',
	'beds',
	'roomRent',
	'down',
	'rate',
	'tax',
	'ins'
];

const NUMBER =
	/(\$\s*)?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)\s*(k\b|m\b|mm\b|thousand\b|million\b|grand\b)?\s*(%|percent\b)?/gi;

const IGNORE_AFTER =
	/^\s*(-|\s)?(ba|bath(room)?s?|sq\.?\s?f(ee)?t|sf|square|car garage|stor(y|ies)|units?\b.*\bbuilt)\b/;
const IGNORE_BEFORE = /\b(built( in)?|year|zip|unit #?|apt #?)\s*$/;

const SMALLEST_BARE_PRICE = 10_000;

const YEARLY = /\b(a|per|each|every|\/)\s*(year|yr)\b|\/\s*yr\b|\byearly\b|\bannual(ly)?\b/;

const rulesFirstMatchWins = [
	{ field: 'beds', after: /^\s*(-|\s)?(bed(room)?s?|br|bd|bdrm)\b/ },
	{ field: 'down', after: /^\s*(%|percent)?\s*(down|dp\b)/, percent: true },
	{ field: 'down', before: /down( payment)?( of| is|:)?\s*$/, percent: true },
	{ field: 'rate', near: /\b(rate|interest|apr|loan at|mortgage at)\b/, percent: true },
	{ field: 'roomRent', near: /\b(room|rooms|per room|a room|by the room)\b/ },
	{ field: 'tax', near: /\btax(es)?\b/ },
	{ field: 'ins', near: /\b(insurance|insure|ins)\b/ },
	{
		field: 'arv',
		near: /\b(arv|after repair|after rehab|worth|value|appraise[sd]?|fixed up|comps?|sell for|resale)\b/
	},
	{
		field: 'rehab',
		near: /\b(rehab|repairs?|reno(vation)?s?|work|fix(es|ing)?|update[sd]?|roof|kitchen|needs|to get it|put into|sink into)\b/
	},
	{
		field: 'rent',
		near: /\b(rents?|renting|rented|lease[sd]?|tenants?|each side|per side|per unit|a unit|each unit|per door|a door|a month|\/mo|monthly)\b/
	},
	{
		field: 'price',
		near: /\b(asking|ask|price[sd]?|list(ed|ing)?|buy(ing)?|bought|purchase[sd]?|offer(ed)?|contract|paid|pay|for sale|cost|seller|wants)\b/
	}
];

function toNumber(match) {
	const [, dollar, digits, scale, percent] = match;
	let value = Number(digits.replace(/,/g, ''));
	const s = (scale ?? '').toLowerCase();
	if (s === 'k' || s === 'thousand' || s === 'grand') value *= 1_000;
	if (s === 'm' || s === 'mm' || s === 'million') value *= 1_000_000;
	return { value, money: !!dollar || !!s, percent: !!percent };
}

function clauses(text) {
	const marked = text.replace(/(\d),(\d{3})/g, '$1\u0000$2').replace(/(\d)\.(\d)/g, '$1\u0001$2');
	return marked
		.split(/[,;.\n]|\b(?:and|but|plus|with)\b/)
		.map((part) => ({ text: part.replace(/\u0000/g, ',').replace(/\u0001/g, '.') }))
		.filter((part) => /\d/.test(part.text));
}

export function parseDeal(text = '') {
	const values = Object.fromEntries(parsedFields.map((k) => [k, '']));
	const filled = [];
	const leftovers = [];
	const lower = String(text).toLowerCase();

	for (const clause of clauses(lower)) {
		const found = [...clause.text.matchAll(NUMBER)].filter((m) => m[2]);
		for (const m of found) {
			const n = toNumber(m);
			if (!Number.isFinite(n.value) || n.value <= 0) continue;
			const before = clause.text.slice(0, m.index);
			const after = clause.text.slice(m.index + m[0].length);
			if (IGNORE_AFTER.test(after) || IGNORE_BEFORE.test(before)) continue;
			const yearly = YEARLY.test(clause.text);
			let field = null;
			for (const rule of rulesFirstMatchWins) {
				if (rule.field === 'rate' && !n.percent) continue;
				if (!rule.percent && n.percent) continue;
				if (rule.after && !rule.after.test(after)) continue;
				if (rule.before && !rule.before.test(before)) continue;
				if (rule.near && !rule.near.test(clause.text)) continue;
				if (values[rule.field] !== '') continue;
				field = rule.field;
				break;
			}
			if (field === 'beds' && (n.value > 30 || n.money)) field = null;
			if ((field === 'down' || field === 'rate') && n.value > 100) field = null;
			if (!field) {
				leftovers.push({ index: leftovers.length, value: n.value, text: m[0].trim() });
				continue;
			}
			let value = n.value;
			if (
				yearly &&
				(field === 'rent' || field === 'tax' || field === 'ins' || field === 'roomRent')
			) {
				value = value / 12;
			}
			values[field] = String(Math.round(value * 100) / 100);
			filled.push(field);
		}
	}
	const houseSized = leftovers.filter((l) => l.value >= SMALLEST_BARE_PRICE && !l.text.includes('%'));
	if (values.price === '' && houseSized.length === 1) {
		values.price = String(houseSized[0].value);
		filled.push('price');
		return { values, filled, leftovers: leftovers.filter((l) => l !== houseSized[0]) };
	}
	return { values, filled, leftovers };
}
