import { json } from '@sveltejs/kit';
import { areaForCity, areaForZip } from '#lib/server/estimates/areas.js';

const LONGEST_PLACE = 80;

export function GET({ url, setHeaders }) {
	const place = (url.searchParams.get('place') ?? '').trim();
	if (!place || place.length > LONGEST_PLACE)
		return json({ error: 'Enter a city and state, or a ZIP code.' }, { status: 400 });
	const area = /^\d{5}$/.test(place) ? areaForZip(place) : areaForCity(place);
	if (!area) return json({ error: 'No numbers for this place yet.' }, { status: 404 });
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({ area });
}
