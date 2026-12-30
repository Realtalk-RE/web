import { mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { FLIP_FIX } from './flip.js';
import { BRRRR_FIX } from './brrrr.js';
import { termYears, estimates } from '#lib/components/Calculator/cashFlow.js';

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;

const FIXES = {
	flip: FLIP_FIX,
	brrrr: BRRRR_FIX,
	dscr: {
		figures(values) {
			const price = num(values.price);
			const down = num(values.down, 25) / 100;
			const rent = num(values.rent);
			const mortgage = mortgagePayment(
				price * (1 - down),
				num(values.rate, 7.5),
				termYears(values)
			);
			const taxEstimated = blank(values.tax);
			const insEstimated = blank(values.ins);
			const tax = taxEstimated ? estimates.tax : num(values.tax);
			const ins = insEstimated ? estimates.ins : num(values.ins);
			const payment = mortgage + tax + ins;
			return {
				rent,
				mortgage,
				tax,
				ins,
				payment,
				taxEstimated,
				insEstimated,
				ratio: payment ? rent / payment : 0
			};
		}
	}
};

export const withFixes = (calculator) =>
	FIXES[calculator.id] ? { ...calculator, ...FIXES[calculator.id] } : calculator;
