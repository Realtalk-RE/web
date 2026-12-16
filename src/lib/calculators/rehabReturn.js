import { cashFlowHref } from '../../routes/analyze/cashFlowHref.js';
import { zipFrom } from './hudRent.js';
import { HOUSE_KEYS } from './house.js';

export const REHAB_FOR = { flip: 'Flip', brrrr: 'BRRRR' };

export function rehabHref(id, values = {}, address = '') {
	const params = new URLSearchParams({ for: id });
	const zip = zipFrom(address);
	if (zip) params.set('zip', zip);
	for (const key of HOUSE_KEYS) {
		const v = String(values[key] ?? '');
		if (/^\d+(\.\d+)?$/.test(v) && (key !== 'addSqft' || Number(v) > 0))
			params.set(key === 'addSqft' ? 'spaceSqft' : key, v);
	}
	return `/analyze/rehab?${params}`;
}

/** The deal this rehab is being priced for, from `?for=`. */
export function dealFor(url) {
	const id = url.searchParams.get('for');
	return REHAB_FOR[id] ? { id, name: REHAB_FOR[id] } : null;
}

/** Back to the deal, with the rehab budget once there is one. */
export function backHref(deal, total) {
	const params = new URLSearchParams();
	if (total > 0) {
		params.set('from', 'rehab');
		params.set('rehab', String(Math.round(total)));
	}
	return cashFlowHref(deal.id, String(params));
}

/** The rehab budget a Cash flow page link brings back from the Rehab estimator, if any. */
export function returnedRehab(url) {
	if (url.searchParams.get('from') !== 'rehab') return '';
	const rehab = url.searchParams.get('rehab') ?? '';
	return /^\d+$/.test(rehab) ? rehab : '';
}
