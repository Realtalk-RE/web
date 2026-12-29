const RENT_BOXES = {
	'cash-flow': ['rent'],
	brrrr: ['rent'],
	'better-than-cash-flow': ['rent'],
	'small-multifamily': ['unitRent1', 'unitRent2', 'unitRent3', 'unitRent4'],
	'section-8-cash-flow': ['marketRent']
};
const PER_UNIT = new Set(['small-multifamily']);

export const takesRentGuess = (id) => id in RENT_BOXES;

export function rentGuessFor(id, home) {
	const rent = Math.round(Number(home?.rentEstimate) || 0);
	if (rent <= 0 || !takesRentGuess(id)) return 0;
	return home.units > 1 && !PER_UNIT.has(id) ? 0 : rent;
}

export function withRentGuess(calculator, home) {
	const rent = rentGuessFor(calculator.id, home);
	if (!rent) return calculator;
	const shown = rent.toLocaleString('en-US');
	return {
		...calculator,
		steps: calculator.steps.map((step) =>
			RENT_BOXES[calculator.id].includes(step.key)
				? {
						...step,
						placeholder: shown,
						hint: `RentCast estimates $${shown} from similar rentals nearby. Tap Next to use it, or type your own.`,
						guess: () => rent
					}
				: step
		)
	};
}
