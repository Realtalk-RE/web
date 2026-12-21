import { json } from '@sveltejs/kit';

const NY_FED_EFFR = 'https://markets.newyorkfed.org/api/rates/unsecured/effr/last/1.json';
const CACHE_SECONDS = 3600;

const percent = (n) => `${Number(n).toFixed(2)}%`;

export async function GET({ fetch, setHeaders }) {
	try {
		const res = await fetch(NY_FED_EFFR);
		if (!res.ok) return json(null, { status: 502 });
		const [latest] = (await res.json()).refRates ?? [];
		if (!latest || latest.targetRateFrom == null || latest.targetRateTo == null) {
			return json(null, { status: 502 });
		}
		setHeaders({ 'cache-control': `public, max-age=${CACHE_SECONDS}` });
		return json({
			range: `${percent(latest.targetRateFrom)}–${percent(latest.targetRateTo)}`,
			asOf: latest.effectiveDate,
			source: 'Federal Reserve Bank of New York'
		});
	} catch {
		return json(null, { status: 502 });
	}
}
