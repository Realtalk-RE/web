import { loanClosing } from '#lib/calculators/loan.js';

const num = (v) => Number(v) || 0;
const blank = (v) => v === '' || v == null;

export function dealFacts(calculator, values = {}) {
	let summary;
	try {
		summary = calculator.run(values);
	} catch {
		return null;
	}
	if (!summary || !Number.isFinite(summary.value)) return null;
	const f = (() => {
		try {
			return calculator.figures?.(values) ?? {};
		} catch {
			return {};
		}
	})();

	const price = num(values.price);
	const rehab = num(values.rehab);
	const flip = calculator.id === 'flip';
	const brrrr = calculator.id === 'brrrr';
	let capital;
	let equity;
	let roi;

	if (flip || brrrr) {
		capital = num(f.cashIn);
		equity = num(f.arv ?? values.arv) - num(f.loan);
		if (flip) roi = capital > 0 ? (num(f.profit) / capital) * 100 : null;
		else {
			const left = -num(f.back);
			roi = left > 0 ? ((num(f.cashFlow) * 12) / left) * 100 : null;
		}
	} else {
		const down = blank(values.down) ? num(f.downPercent ?? f.down ?? 25) : num(values.down);
		const loan = price * (1 - down / 100);
		capital = (price * down) / 100 + loanClosing(calculator, values) + rehab + num(f.r?.furnish);
		equity = price - loan;
		const monthly = String(summary.per ?? '').includes('mo') ? summary.value : num(f.cashFlow);
		roi = capital > 0 ? ((monthly * 12) / capital) * 100 : null;
	}

	return {
		price,
		sqft: num(values.sqft),
		beds: num(values.beds),
		baths: num(values.homeBaths),
		roi,
		roiLabel: flip ? 'ROI' : brrrr ? 'ROI on cash left in' : 'ROI · cash-on-cash',
		equity,
		capital
	};
}
