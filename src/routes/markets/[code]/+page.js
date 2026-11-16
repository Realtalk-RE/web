import { error } from '@sveltejs/kit';
import { marketFor } from '#lib/market/markets.js';

export function load({ params }) {
	const market = marketFor(params.code);
	if (!market) error(404, 'We don’t cover that market yet');
	return { market };
}
