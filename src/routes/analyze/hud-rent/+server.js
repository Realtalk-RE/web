import { json } from '@sveltejs/kit';
import safmr from '#lib/server/hud/safmr.json';

export function GET({ url, setHeaders }) {
	const zip = (url.searchParams.get('zip') ?? '').trim();
	if (!/^\d{5}$/.test(zip)) return json({ error: 'Enter a 5-digit ZIP code.' }, { status: 400 });
	const entry = safmr.zips[zip];
	if (!entry) return json({ error: 'HUD has no fair market rent for this ZIP.' }, { status: 404 });
	const [area, ...rents] = entry;
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({ zip, year: safmr.year, area: safmr.areas[area], rents });
}
