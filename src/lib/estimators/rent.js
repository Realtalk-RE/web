export const FEWEST_RENTALS = 3;
export const MOST_RENTALS = 12;
const LOW_SHARE = 0.25;
const HIGH_SHARE = 0.75;

export const rentOf = (text) => {
	const rent = Number(String(text ?? '').replace(/[^0-9.]/g, ''));
	return Number.isFinite(rent) && rent > 0 ? rent : 0;
};

function at(sorted, share) {
	const place = (sorted.length - 1) * share;
	const below = Math.floor(place);
	const above = Math.ceil(place);
	return sorted[below] + (sorted[above] - sorted[below]) * (place - below);
}

export function rentSummary(typed) {
	const rents = typed
		.map(rentOf)
		.filter(Boolean)
		.sort((a, b) => a - b);
	if (rents.length < FEWEST_RENTALS) return null;
	return {
		count: rents.length,
		average: rents.reduce((sum, rent) => sum + rent, 0) / rents.length,
		median: at(rents, 0.5),
		low: at(rents, LOW_SHARE),
		high: at(rents, HIGH_SHARE)
	};
}

export function withRoom(typed) {
	const full = typed.every((rent) => String(rent).trim());
	return full && typed.length < MOST_RENTALS ? [...typed, ''] : typed;
}
