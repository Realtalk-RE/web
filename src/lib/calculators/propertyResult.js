import { cashFlow, cashFlowRows, DEFAULT_TERM } from '#lib/components/Calculator/cashFlow.js';

const DEFAULT_DOWN = 25;

export function propertyResult(property) {
	const price = Number(property?.price) || 0;
	const rent = Number(property?.rent) || 0;
	if (!price || !rent) return null;
	const flow = cashFlow(property, price);
	const down =
		property.down === '' || property.down == null ? DEFAULT_DOWN : Number(property.down) || 0;
	const invested = price * (down / 100);
	const yearly = flow.cashFlow * 12;
	const operating = (flow.rent - flow.tax - flow.ins - flow.hoa - flow.reserves) * 12;
	return {
		...flow,
		price,
		invested,
		yearly,
		capRate: (operating / price) * 100,
		cashOnCash: invested ? (yearly / invested) * 100 : 0,
		term: Number(property.term) || DEFAULT_TERM,
		rows: cashFlowRows(flow)
	};
}
