import { findCalculator } from '#lib/components/Calculator/calculators.js';
import { money } from '#lib/components/Calculator/cashFlow.js';

const RECEIPT_CALCULATOR = 'cash-flow';

const receiptDate = (when) => {
	const date = when ? new Date(when) : new Date();
	return Number.isNaN(date.getTime())
		? ''
		: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export function calcReceipt(calculation, createdAt) {
	const calculator = findCalculator(RECEIPT_CALCULATOR);
	const price = Number(calculation.price);
	return {
		receipt: calculator.receipt(calculation),
		summary: calculator.run(calculation),
		title: `${calculator.name} receipt`,
		place: price ? money(price) : '',
		date: receiptDate(createdAt),
		sourcesLabel: 'Run your own',
		sourcesHref: `/analyze/${RECEIPT_CALCULATOR}`
	};
}

export const profileHref = (handle) => `/profile/${encodeURIComponent(handle)}`;
