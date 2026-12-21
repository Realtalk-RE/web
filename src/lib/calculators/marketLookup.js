import { getMarket, searchPlaces } from '#lib/learn/markets/data.js';
import { placeQueries, ratesFrom } from './marketRates.js';

const marketIdOf = (result) => result?.market?.id ?? (result?.kind === 'market' ? result.id : null);

export async function marketRates(address) {
	for (const q of placeQueries(address)) {
		const results = await searchPlaces(q);
		const id = results.map(marketIdOf).find(Boolean);
		if (!id) continue;
		const market = await getMarket(id);
		if (!market?.metrics) return null;
		const { app, rent } = ratesFrom(market.metrics);
		return { name: market.name, app, rent };
	}
	return null;
}
