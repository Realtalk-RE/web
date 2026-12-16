export function districtSlots(count, spanUnits, gapUnits) {
	if (count < 1) return { slots: [], halfUnits: spanUnits / 2 };
	const cols = Math.ceil(Math.sqrt(count));
	const rows = Math.ceil(count / cols);
	const step = spanUnits + gapUnits;
	const slots = Array.from({ length: count }, (_, index) => {
		const row = Math.floor(index / cols);
		const inRow = Math.min(cols, count - row * cols);
		return {
			x: ((index % cols) - (inRow - 1) / 2) * step,
			z: (row - (rows - 1) / 2) * step
		};
	});
	const longest = Math.max(cols, rows);
	return { slots, halfUnits: (longest * spanUnits + (longest - 1) * gapUnits) / 2 };
}
