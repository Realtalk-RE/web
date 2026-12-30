import { json } from '@sveltejs/kit';
import { searchCities } from '#lib/server/estimates/areas.js';

const LONGEST_SEARCH = 80;

export function GET({ url, setHeaders }) {
	const text = (url.searchParams.get('q') ?? '').slice(0, LONGEST_SEARCH);
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({ cities: searchCities(text) });
}
