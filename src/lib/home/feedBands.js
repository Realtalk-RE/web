export const BAND_SIZES = [1, 2, 3];

export function bandsOf(items, sizes = BAND_SIZES) {
	const bands = [];
	let start = 0;
	for (let i = 0; start < items.length; i += 1) {
		const size = sizes[i % sizes.length];
		bands.push(items.slice(start, start + size));
		start += size;
	}
	return bands;
}
