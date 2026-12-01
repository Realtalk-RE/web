import { json } from '@sveltejs/kit';
import safmr from '#lib/server/hud/safmr.json';
import labor from '#lib/server/bls/labor.json';
import { laborIndex } from '#lib/calculators/laborCost.js';

function areaFor(zip) {
	const entry = safmr.zips[zip];
	if (!entry) return null;
	const code = safmr.codes[entry[0]] ?? '';
	if (code.startsWith('M') && labor.metros[code.slice(1)]) return labor.metros[code.slice(1)];
	if (code.startsWith('C')) return labor.states[code.slice(1, 3)] ?? null;
	return null;
}

export function GET({ url, setHeaders }) {
	const zip = (url.searchParams.get('zip') ?? '').trim();
	if (!/^\d{5}$/.test(zip)) return json({ error: 'Enter a 5-digit ZIP code.' }, { status: 400 });
	const area = areaFor(zip);
	if (!area) return json({ error: 'No labor data for this ZIP.' }, { status: 404 });
	const [name, ...wages] = area;
	setHeaders({ 'cache-control': 'public, max-age=86400' });
	return json({
		zip,
		year: labor.year,
		area: name,
		index: laborIndex(labor.trades, wages, labor.national)
	});
}
