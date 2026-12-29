import { loanPart } from '#lib/doors/numbers.js';

const LONGEST_MONTHS = 720;
const PAID = 0.005;

export const debtsOf = (houses) =>
	houses
		.flatMap((house) =>
			house.loans.map((loan) => ({
				house,
				loan,
				balance: loan.balance,
				rate: loan.rate,
				payment: Math.round(loanPart(loan, house.costs) || 0)
			}))
		)
		.filter((debt) => debt.balance > 0 && debt.payment > 0 && debt.rate !== null);

const smallestFirst = (a, b) => a.balance - b.balance;
export const highestRateFirst = (a, b) => b.rate - a.rate;

export function payOff(debts, extra, rollOver, compare = smallestFirst) {
	const open = debts.map((debt) => ({ ...debt, start: debt.balance, doneIn: 0, added: 0 }));
	const order = [...open].sort(compare);
	const monthly = open.reduce((sum, debt) => sum + debt.payment, 0) + extra;
	let interest = 0;
	let months = 0;
	while (open.some((debt) => debt.balance > 0) && months < LONGEST_MONTHS) {
		months += 1;
		let left = rollOver ? monthly : 0;
		for (const debt of open) {
			if (debt.balance <= 0) continue;
			const charge = (debt.balance * debt.rate) / 1200;
			interest += charge;
			debt.balance += charge;
			const paid = Math.min(debt.balance, debt.payment);
			debt.balance -= paid;
			left -= paid;
		}
		if (rollOver)
			for (const debt of order) {
				if (debt.balance <= 0 || left <= 0) continue;
				const paid = Math.min(debt.balance, left);
				debt.balance -= paid;
				left -= paid;
			}
		const target = order.find((debt) => !debt.doneIn);
		const freed = open.filter((debt) => debt.doneIn).reduce((sum, debt) => sum + debt.payment, 0);
		for (const debt of order) {
			if (debt.doneIn || debt.balance > PAID) continue;
			debt.balance = 0;
			debt.doneIn = months;
			debt.added = debt === target ? freed + extra : 0;
			debt.rolled = freed > 0;
		}
	}
	return { months, interest, order, finished: open.every((debt) => debt.doneIn) };
}

export function spanOf(months) {
	const years = Math.floor(months / 12);
	const rest = months % 12;
	const parts = [
		years && `${years} ${years === 1 ? 'year' : 'years'}`,
		rest && `${rest} ${rest === 1 ? 'month' : 'months'}`
	].filter(Boolean);
	return parts.join(', ') || '0 months';
}

export function monthFromNow(months, today = new Date()) {
	const date = new Date(today.getFullYear(), today.getMonth() + months, 1);
	return `${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
}
