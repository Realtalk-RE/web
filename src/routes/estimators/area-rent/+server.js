import { json } from '@sveltejs/kit';
import { areaRents } from '#lib/estimators/areaRent.js';
import safmr from '#lib/server/hud/safmr.json';
import zipRents from '#lib/server/research/zip-rents.json';

export function GET({ url, setHeaders }) {
	const zip = (url.searchParams.get('zip') ?? '').trim();
	if (!/^\d{5}$/.test(zip)) return json({ error: 'Enter a 5-digit ZIP code.' }, { status: 400 });
	const hud = safmr.zips[zip];
	if (!hud) return json({ error: 'We have no rents for this ZIP.' }, { status: 404 });
	const zillow = zipRents.zips[zip];
	const rents = areaRents(hud.slice(1), zillow);
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({
		zip,
		rents,
		hud_year: safmr.year,
		zillow_as_of: zillow ? zipRents.as_of : ''
	});
}
