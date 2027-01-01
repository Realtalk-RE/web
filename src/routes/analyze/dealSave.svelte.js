import { recordResult } from '#lib/calculators/pastResults.js';
import { getDeal, saveAnalysis } from '#lib/vault/deals.js';

const saved = $state({ key: '', dealId: '' });

export const saveKey = (calculator, values) => `${calculator.id}:${JSON.stringify(values)}`;

export const isSaved = (calculator, values) => saved.key === saveKey(calculator, values);

export const savedDeal = () => getDeal(saved.dealId);

export const savedHref = () => `/deals#${getDeal(saved.dealId)?.stage ?? 'analyze'}`;

export function saveDeal(calculator, values, title, { dealId = '', address = '' } = {}) {
	const [entry] = recordResult(calculator, values, title);
	if (!entry) return '';
	saved.dealId = saveAnalysis(entry, { dealId, address });
	saved.key = saveKey(calculator, values);
	return saved.dealId;
}
