import {
	INS_PREMIUMS,
	LANDLORD_MARKUP,
	PREMIUM_COVERAGE,
	TAX_RATES
} from '#lib/calculators/costs.js';
import { amountOf } from './record.js';
import { stateOf } from './places.js';

export const REPAIRS_PERCENT = 10;
export const VACANCY_PERCENT = 5;

const termOf = (loan) => {
	const years = loan.type.match(/^(\d+)-yr/)?.[1];
	return years ? Number(years) * 12 : null;
};

export function paymentOn(balance, ratePercent, months) {
	const rate = ratePercent / 1200;
	return rate ? (balance * rate) / (1 - Math.pow(1 + rate, -months)) : balance / months;
}

function firstLoan(draft, loan) {
	const paid = amountOf(draft.paid);
	const down = amountOf(draft.down);
	const rate = amountOf(loan.rate);
	const months = termOf(loan);
	if (draft.loans[0] !== loan || !paid || down === null || down >= paid) return null;
	if (!months || rate === null) return null;
	return { amount: paid - down, rate, months };
}

export function typicalTax(value, city) {
	const rate = TAX_RATES[stateOf(city)];
	return value && rate ? Math.round((value * rate) / 100) : null;
}

export function typicalInsurance(value, city) {
	const premium = INS_PREMIUMS[stateOf(city)];
	return value && premium
		? Math.round(((value * premium) / PREMIUM_COVERAGE) * LANDLORD_MARKUP)
		: null;
}

export const suggestTax = (draft) => typicalTax(amountOf(draft.value), draft.city);
export const suggestInsurance = (draft) => typicalInsurance(amountOf(draft.value), draft.city);

export function suggestPayment(draft, loan) {
	const first = firstLoan(draft, loan);
	if (!first) return null;
	const escrow =
		loan.escrow === 'yes'
			? ((amountOf(draft.tax) || 0) + (amountOf(draft.insurance) || 0)) / 12
			: 0;
	return Math.round(paymentOn(first.amount, first.rate, first.months) + escrow);
}

export function suggestBalance(draft, loan, today = new Date()) {
	const first = firstLoan(draft, loan);
	const bought = draft.boughtOn.match(/^(\d\d)\/(\d{4})$/);
	if (!first || !bought) return null;
	const paidMonths =
		(today.getFullYear() - Number(bought[2])) * 12 + today.getMonth() + 1 - Number(bought[1]);
	if (paidMonths < 0 || paidMonths >= first.months) return null;
	const rate = first.rate / 1200;
	const grown = Math.pow(1 + rate, paidMonths);
	return Math.round(
		rate
			? first.amount * grown -
					(paymentOn(first.amount, first.rate, first.months) * (grown - 1)) / rate
			: first.amount - (first.amount / first.months) * paidMonths
	);
}
