import { findCalculator } from '#lib/calculators/index.js';
import { calculationHref } from '#lib/calculators/reviewDeal.js';

export function dealReceipt(deal) {
	const calculator = deal?.calc && findCalculator(deal.calc.id);
	if (!calculator?.receipt) return null;
	const values = {
		...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])),
		...deal.calc.values
	};
	try {
		const summary = calculator.run(values);
		if (!Number.isFinite(summary?.value)) return null;
		const date = new Date(deal.addedAt);
		return {
			receipt: calculator.receipt(values),
			summary,
			heading: calculator.name,
			title: `${calculator.name} receipt`,
			place: deal.title,
			date: Number.isNaN(date.getTime())
				? ''
				: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
			sourcesLabel: 'Run it yourself',
			sourcesHref: calculationHref({ calculator: calculator.id, ...deal.calc.values })
		};
	} catch {
		return null;
	}
}
