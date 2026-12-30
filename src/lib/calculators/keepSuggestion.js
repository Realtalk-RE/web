import { HOUSE_KEYS } from './house.js';

export const EXAMPLE_ONLY = {
	commercial: ['opex'],
	'max-offer': ['target', 'tax'],
	refinance: ['cashOut'],
	rehab: ['homeBaths', 'baths'],
	'section-8-cash-flow': ['marketRent'],
	taxes: ['wages']
};

const blank = (value) => value === '' || value == null;
const digits = (text) => String(text ?? '').replace(/[$,\s]/g, '');

export function keepSuggestion(calculator, step, values) {
	if (!step || step.options || !blank(values[step.key])) return null;
	if (EXAMPLE_ONLY[calculator.id]?.includes(step.key)) return null;
	const gray = digits(step.placeholder);
	if (!/^\d+(\.\d+)?$/.test(gray)) return null;
	if (step.keep || HOUSE_KEYS.includes(step.key)) return { value: gray };
	return step.canSkip ? { skip: true } : null;
}
