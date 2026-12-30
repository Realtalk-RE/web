import { closingOn } from './loan.js';
import { setAsideShare } from '#lib/components/Calculator/cashFlow.js';

const LABEL = 'Cash-on-cash';
const pct = (yearly, cash) => (cash > 0 ? (yearly / cash) * 100 : 0);

const FIGURES = {
	flip: (f) => ({
		cash: f.cashIn,
		value: pct(f.profit, f.cashIn),
		label: `${LABEL} · on this flip`
	}),
	brrrr: (f) => {
		const left = Math.max(0, -f.back);
		return left > 0
			? { cash: left, value: pct(f.cashFlow * 12, left), label: `${LABEL} · on the cash left in` }
			: {
					cash: f.cashIn,
					value: pct(f.cashFlow * 12, f.cashIn),
					label: `${LABEL} · on the cash you first put in`
				};
	},
	dscr: (f, values) => {
		const down = (values.down === '' || values.down == null ? 25 : Number(values.down)) / 100;
		const price = Number(values.price) || 0;
		const cash = price * down + closingOn(price * (1 - down), values);
		const monthly = f.rent - f.payment - f.rent * setAsideShare(values);
		return { cash, value: pct(monthly * 12, cash), label: LABEL };
	},
	'max-offer': (f) => ({ value: pct(f.target * 12, f.cash), label: LABEL }),
	'better-than-cash-flow': (f) => {
		const flow = (f.pillars.cashFlow + f.pillars.forcedCash) / (f.t || 1);
		return { value: pct(flow, f.cash), label: `${LABEL} · before rent growth` };
	}
};

const HOME_LOAN_DOWN = { 'cash-flow': 25, 'house-hack': 3.5 };

function withClosingCounted(calculator) {
	const usual = HOME_LOAN_DOWN[calculator.id];
	if (usual === undefined) return calculator;
	return {
		...calculator,
		receipt(values) {
			const receipt = calculator.receipt.call(this, values);
			const price = Number(values.price) || 0;
			const blank = values.down === '' || values.down == null;
			const share = (blank ? usual : Number(values.down) || 0) / 100;
			const cash = price * share + closingOn(price * (1 - share), values);
			return {
				...receipt,
				ratios: receipt.ratios.map((row) =>
					hasIt([row]) ? { ...row, value: pct(receipt.yearly, cash), cash } : row
				)
			};
		}
	};
}

const hasIt = (ratios) => ratios.some((r) => /^cash.on.cash/i.test(r.label));

export function withCashOnCash(calculator) {
	const figure = FIGURES[calculator.id];
	if (!figure || !calculator.receipt || !calculator.figures) return withClosingCounted(calculator);
	return {
		...calculator,
		receipt(values) {
			const receipt = calculator.receipt.call(this, values);
			const ratios = receipt.ratios ?? [];
			if (hasIt(ratios)) return receipt;
			const { value, label, cash } = figure(this.figures(values), values);
			if (!Number.isFinite(value)) return receipt;
			const row = { label, value, format: 'percent', up: value >= 0, cash };
			return { ...receipt, ratios: [...ratios, row] };
		}
	};
}
