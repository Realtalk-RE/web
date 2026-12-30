import {
	cashFlow,
	cashFlowRows,
	DEFAULT_TERM,
	isBlank
} from '#lib/components/Calculator/cashFlow.js';
import { pmiOn, stateFrom, withCostsFilled } from './costs.js';
import { closingOn } from './loan.js';

const DEFAULT_DOWN = 25;

export function propertyResult(property) {
	const price = Number(property?.price) || 0;
	const rent = Number(property?.rent) || 0;
	if (!price || !rent) return null;
	const values = { ...property, taxState: stateFrom(property.address) };
	const base = cashFlow(withCostsFilled(values));
	const down = isBlank(property.down) ? DEFAULT_DOWN : Number(property.down) || 0;
	const loan = price * (1 - down / 100);
	const pmi = pmiOn(loan, down, values);
	const flow = {
		...base,
		pmi,
		cashFlow: base.cashFlow - pmi,
		taxEstimated: isBlank(property.tax),
		insEstimated: isBlank(property.ins)
	};
	const invested = price * (down / 100) + closingOn(loan, values);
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
		rows: cashFlowRows(flow).flatMap((row) =>
			row.label === 'Mortgage' && pmi > 0
				? [row, { label: 'PMI', amount: pmi, estimated: isBlank(property.pmi) }]
				: [row]
		)
	};
}
