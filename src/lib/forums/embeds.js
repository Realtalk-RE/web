import { findCalculator } from '#lib/calculators/index.js';
import { calculationHref } from '#lib/calculators/reviewDeal.js';
import { money } from '#lib/components/Calculator/cashFlow.js';
import { withoutDeal } from './dealEmbed.js';

// Older posts carry only Cash flow's numbers; newer ones name their calculator.
const RECEIPT_CALCULATOR = 'cash-flow';

const receiptDate = (when) => {
	const date = when ? new Date(when) : new Date();
	return Number.isNaN(date.getTime())
		? ''
		: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export function calcReceipt(calculation, createdAt) {
	const { calculator: id, ...typed } = withoutDeal(calculation);
	const calculator = findCalculator(id) ?? findCalculator(RECEIPT_CALCULATOR);
	// Blank boxes are sent as missing; the calculators expect them as ''.
	const values = { ...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])), ...typed };
	const price = Number(values.price);
	return {
		receipt: calculator.receipt(values),
		summary: calculator.run(values),
		title: `${calculator.name} receipt`,
		place: price ? money(price) : '',
		date: receiptDate(createdAt),
		sourcesLabel: 'Run it yourself',
		sourcesHref: calculationHref({ calculator: calculator.id, ...values })
	};
}

export const profileHref = (handle) => `/profile/${encodeURIComponent(handle)}`;
