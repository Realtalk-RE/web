import { recordResult } from '#lib/calculators/pastResults.js';
import { trackResult } from '#lib/vault/deals.js';

const saved = $state({ key: '' });

export const saveKey = (calculator, values) => `${calculator.id}:${JSON.stringify(values)}`;

export const isSaved = (calculator, values) => saved.key === saveKey(calculator, values);

export function saveDeal(calculator, values, title) {
	const [entry] = recordResult(calculator, values, title);
	if (!entry) return false;
	trackResult(entry);
	saved.key = saveKey(calculator, values);
	return true;
}
