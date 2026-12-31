import { addressKey, tidyAddress } from '#lib/calculators/savedProperties.js';
import { recordResult } from '#lib/calculators/pastResults.js';
import { getDeal, listDeals, saveAnalysis, setCheck, setRecord, setStage } from './deals.js';

const filled = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {}).filter(([, v]) => v !== '' && v != null && typeof v !== 'object')
	);

const isRehabCard = (deal) => deal?.kind === 'result' && deal.calc?.id === 'rehab';

export function dealForRehab({ dealId = '', address = '' } = {}) {
	const key = addressKey(address);
	return (
		(dealId && getDeal(dealId)) ||
		(key && listDeals().find((deal) => addressKey(deal.address) === key)) ||
		null
	);
}

export function saveRehab(calculator, values, { dealId = '', address = '' } = {}) {
	const place = tidyAddress(address);
	const existing = dealForRehab({ dealId, address: place });
	const kept = !!existing && !isRehabCard(existing);
	let id = existing?.id ?? '';
	if (!kept) {
		const [entry] = recordResult(calculator, values, place);
		if (!entry) return null;
		const ranNumbers = !!existing?.checks?.numbers;
		id = saveAnalysis(entry, { dealId: id, address: place });
		setCheck(id, 'numbers', ranNumbers);
	}
	setRecord(id, 'repairs', {
		amount: String(Math.round(calculator.figures(values).total)),
		values: filled(values)
	});
	if (getDeal(id)?.stage === 'watch') setStage(id, 'analyze');
	return { deal: getDeal(id), kept };
}
