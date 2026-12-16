export const HOUSE_KEYS = ['sqft', 'beds', 'homeBaths', 'addSqft'];

export const HOUSE_FOR = [
	'cash-flow',
	'cap-rate',
	'brrrr',
	'dscr',
	'house-hack',
	'flip',
	'mid-term',
	'short-term',
	'rental-strategy',
	'better-than-cash-flow',
	'max-offer',
	'rent-vs-buy',
	'home-cost',
	'section-8-cash-flow'
];

const WHERE = 'It’s on the listing, or search the address on your county assessor’s website.';

export const sqftStep = {
	key: 'sqft',
	label: 'Square footage',
	short: 'Sq ft',
	hint: `The finished living space. ${WHERE}`,
	question: 'What’s the square footage?',
	prefix: '',
	suffix: 'sq ft',
	placeholder: '1,600'
};

export const bedsStep = {
	key: 'beds',
	label: 'Bedrooms',
	short: 'Beds',
	hint: `Count every bedroom in the house; a studio is 0. ${WHERE}`,
	question: 'How many bedrooms does it have?',
	prefix: '',
	suffix: '',
	placeholder: '3',
	zeroOk: true
};

export const homeBathsStep = {
	key: 'homeBaths',
	label: 'Bathrooms',
	short: 'Baths',
	hint: `Count a half bath as 0.5. ${WHERE}`,
	question: 'How many bathrooms does it have?',
	prefix: '',
	suffix: '',
	placeholder: '2',
	decimal: true
};

export const addSqftStep = {
	key: 'addSqft',
	label: 'Potential square footage to be added',
	short: 'Could add',
	hint: 'Space you could turn into living space: a basement, attic, garage, sunroom or porch. Enter 0 if there’s none.',
	question: 'How much square footage could you add?',
	prefix: '',
	suffix: 'sq ft',
	placeholder: '0',
	canSkip: true
};

export const HOUSE_STEPS = [sqftStep, bedsStep, homeBathsStep, addSqftStep];

export function withHouse(calculator) {
	if (!HOUSE_FOR.includes(calculator.id)) return calculator;
	const own = (key) => calculator.steps.find((s) => s.key === key);
	const first = HOUSE_STEPS.map((s) => own(s.key) ?? s);
	const rest = calculator.steps.filter((s) => !HOUSE_KEYS.includes(s.key));
	const fields = calculator.fields
		? [
				{ label: 'The house', keys: HOUSE_KEYS },
				...calculator.fields
					.map((g) => ({ ...g, keys: g.keys.filter((k) => !HOUSE_KEYS.includes(k)) }))
					.filter((g) => g.keys.length)
			]
		: calculator.fields;
	return { ...calculator, steps: [...first, ...rest], fields };
}
