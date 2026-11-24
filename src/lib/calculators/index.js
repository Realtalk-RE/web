import { calculators as designCalculators } from '#lib/components/Calculator/calculators.js';
import { moreCalculators } from './more.js';

const designIds = new Set(designCalculators.map((c) => c.id));

export const calculators = [
	...designCalculators,
	...moreCalculators.filter((c) => !designIds.has(c.id))
];

export function findCalculator(id) {
	return calculators.find((c) => c.id === id) ?? null;
}
