import { findCalculator } from '#lib/calculators/index.js';
import { dealCalculation, withoutDeal } from '#lib/forums/dealEmbed.js';

const kept = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {})
			.filter(([, v]) => v !== '' && v != null && typeof v !== 'object')
			.map(([k, v]) => [k, String(v)])
	);

export function cardCalculation(calculatorId, values, address = '', photo = '') {
	return {
		calculator: calculatorId,
		...kept(values),
		...(address && { deal_address: address }),
		...(/^https:\/\//.test(photo) && { deal_photo: photo })
	};
}

export const dealCardCalculation = (deal) => (deal?.calc ? dealCalculation(deal) : null);

export function calculationFor(deal) {
	const values = {
		...Object.fromEntries(Object.entries(deal.numbers ?? {}).map(([k, v]) => [k, v ?? ''])),
		...(deal.calc?.values ?? {})
	};
	return dealCardCalculation(deal) ?? cardCalculation('cash-flow', values, deal.title, deal.image);
}

export function readCard(calculation) {
	const c = calculation ?? {};
	const calculator = findCalculator(c.calculator) ?? findCalculator('cash-flow');
	const values = {
		...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])),
		...withoutDeal(c)
	};
	delete values.calculator;
	return {
		calculator,
		values,
		address: c.deal_address ?? '',
		photo: c.deal_photo ?? ''
	};
}

export const cardHref = (calculation) => `/card?${new URLSearchParams(kept(calculation))}`;

export function cardFromSearch(params) {
	const calculation = Object.fromEntries(params.entries());
	return calculation.calculator && findCalculator(calculation.calculator) ? calculation : null;
}
