import { asOfLabel, loadRates } from '#lib/rates/rates.js';
import { EXAMPLE_RATE } from './assumptions.js';

export async function reviewRate() {
	const found = await loadRates();
	const row = found?.rates.find(({ id }) => id === 'investment');
	if (!row) return EXAMPLE_RATE;
	return {
		percent: row.rate,
		live: true,
		note: `The average investment property rate on ${asOfLabel(found.asOf)} was ${row.rate.toFixed(2)}%.`
	};
}
