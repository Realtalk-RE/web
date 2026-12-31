import { json } from '@sveltejs/kit';
import { zipHome } from '#lib/server/research/zipHomes.js';

export function GET({ url, setHeaders }) {
	const zip = (url.searchParams.get('zip') ?? '').trim();
	if (!/^\d{5}$/.test(zip)) return json({ error: 'Enter a 5-digit ZIP code.' }, { status: 400 });
	const home = zipHome(zip);
	if (!home) return json({ error: 'We have no homes for this ZIP.' }, { status: 404 });
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({ zip, ...home });
}
