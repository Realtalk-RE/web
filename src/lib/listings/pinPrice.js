const THOUSAND = 1000;
const MILLION = 1_000_000;

export function pinPrice(price) {
	if (!Number.isFinite(price)) return '';
	if (price >= MILLION) {
		const millions = Math.round((price / MILLION) * 10) / 10;
		return `$${millions}M`;
	}
	return `$${Math.round(price / THOUSAND)}k`;
}
