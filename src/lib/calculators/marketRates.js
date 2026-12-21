export const yearlyRate = (text) => {
	const found = String(text ?? '').match(/([+\-−]?\d+(?:\.\d+)?)%\s*a year/);
	if (!found) return null;
	const n = Number(found[1].replace('−', '-'));
	return Number.isFinite(n) ? n : null;
};

const pick = (...candidates) => candidates.find((n) => Number.isFinite(n)) ?? null;

export function ratesFrom(metrics = {}) {
	return {
		app: pick(yearlyRate(metrics.home_value_history), metrics.price_growth_10y),
		rent: pick(yearlyRate(metrics.rent_history), metrics.rent_growth_1y)
	};
}

export function placeQueries(address) {
	const text = String(address ?? '');
	const zip = text.match(/\b(\d{5})(?:-\d{4})?\s*(?:,?\s*(?:USA|US))?\s*$/)?.[1];
	const parts = text
		.split(',')
		.map((p) => p.trim())
		.filter(Boolean);
	const state = text.match(/\b([A-Z]{2})\s*,?\s*\d{5}/)?.[1] ?? '';
	const last = parts.at(-1)?.replace(/\s*\b[A-Z]{2}\s*\d{5}.*$/, '') ?? '';
	const city = last || (parts.at(-2) ?? '');
	return [zip, city && state ? `${city}, ${state}` : ''].filter(Boolean);
}

export const roundGuess = (step, value) =>
	step.suffix === '%' || step.decimal ? Math.round(value * 100) / 100 : Math.round(value);
