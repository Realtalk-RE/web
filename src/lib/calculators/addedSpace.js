export const ADDED_SPACE_SHARE = { low: 0.5, mid: 0.6, high: 0.75 };

const roundTo = (n, step) => Math.round(n / step) * step;

export function addedSpaceValue(values = {}) {
	const added = Number(values.addSqft) || 0;
	const sqft = Number(values.sqft) || 0;
	const arv = Number(values.arv) || 0;
	const price = Number(values.price) || 0;
	const worth = arv || price;
	if (added <= 0 || sqft <= 0 || worth <= 0) return null;
	const perSqft = worth / sqft;
	const at = (share) => roundTo(added * perSqft * share, 1000);
	return {
		added,
		perSqft: Math.round(perSqft),
		basis: arv ? 'value after rehab' : 'purchase price',
		value: at(ADDED_SPACE_SHARE.mid),
		low: at(ADDED_SPACE_SHARE.low),
		high: at(ADDED_SPACE_SHARE.high)
	};
}
