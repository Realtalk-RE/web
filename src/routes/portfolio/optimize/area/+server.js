import { error, json } from '@sveltejs/kit';
import { featureOn } from '#lib/features.js';
import { areaFor } from '#lib/server/optimize/area.js';

const LONGEST_CITY = 80;

export function GET({ url, setHeaders }) {
	if (!featureOn('optimize')) error(404, 'Not found');
	const city = (url.searchParams.get('city') ?? '').trim().slice(0, LONGEST_CITY);
	const area = areaFor(city);
	if (!area)
		return json({ error: 'We don’t have area numbers for this city yet.' }, { status: 404 });
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json(area);
}
