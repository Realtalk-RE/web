// How a post's attachments render, shared by /forums and /profile/[handle].
import { cashFlow, cashFlowRows, money } from '#lib/components/Calculator/cashFlow.js';

/** A cash-flow calculation embed → CalcBars props. */
export function calcBars(calculation) {
	const result = cashFlow(calculation);
	return {
		title: `Cash flow · ${money(Number(calculation.price))}`,
		result: `${money(result.cashFlow)}/mo`,
		up: result.cashFlow >= 0,
		rows: cashFlowRows(result).map((r) => ({
			label: r.estimated ? `${r.label} (est.)` : r.label,
			amount: r.amount,
			display: money(r.amount)
		})),
		note: `${calculation.down || 25}% down · ${calculation.rate || 6.75}% · 30-year fixed`
	};
}

/** Where a handle's profile lives. */
export const profileHref = (handle) => `/profile/${encodeURIComponent(handle)}`;
