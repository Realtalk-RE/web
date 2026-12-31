import { calculationHref } from '#lib/calculators/reviewDeal.js';

export const receiptDay = () =>
	new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

export function dealReceiptProps({ calculator, values, title = '', runs = 0, date = '' }) {
	try {
		const filled = { ...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])), ...values };
		const summary = calculator.run(filled);
		if (!Number.isFinite(summary?.value)) return null;
		return {
			receipt: calculator.receipt(filled),
			summary,
			heading: calculator.name,
			title: `${calculator.name} receipt`,
			place: title,
			date,
			run: `Run ${Math.max(1, runs)}`,
			sourcesLabel: 'Run it yourself',
			sourcesHref: calculationHref({ calculator: calculator.id, ...values })
		};
	} catch {
		return null;
	}
}
