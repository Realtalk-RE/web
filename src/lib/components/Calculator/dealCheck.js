/**
 * Deal check — one set of numbers run through every way to use a property: a long-term
 * rental, rented by the room, a BRRRR and a flip. Each strategy gets a plain verdict
 * ("works" / "close" / "no", or "missing" when a number it needs wasn't given), the one
 * figure that decides it, and the same yardstick for all four — the yearly return on the
 * cash you put in — so the same house can be ranked by which way makes the most money:
 * "Most profitable rented by the room: 18% a year on your cash. Next best as a rental, 6%."
 *
 *  - rental, rooms: cash in = down payment + buying costs + rehab; return = a year of cash
 *    flow over that.
 *  - BRRRR: cash in = what stays in after the refi; all of it back with the rent still
 *    covering the new loan ranks first.
 *  - flip: cash in = price + rehab + buying and holding costs, paid in cash; the profit is
 *    annualized over the hold, so six months of flipping compares with a year of rent.
 *
 * An algorithm on purpose: no model reads, labels or judges anything. A description is read
 * by rules (./dealParse.js). Every blank falls back to a default listed in `assumptions`, so
 * each number on screen has a source (rule 03).
 * Plain JS with no UI so the iOS and Android deal checks can mirror it line for line.
 *
 * Values are the strings typed into each field (digits and a dot), like every calculator.
 */
import { cashFlow, estimates, money } from './cashFlow.js';
import { mortgagePayment } from './calculators.js';

/** The fields, in the order the form shows them. `need` lists who uses each one. */
export const dealFields = [
	{ key: 'price', label: 'Price', prefix: '$', suffix: '', placeholder: '240,000' },
	{ key: 'rehab', label: 'Rehab budget', prefix: '$', suffix: '', placeholder: '40,000' },
	{ key: 'arv', label: 'Value after rehab', prefix: '$', suffix: '', placeholder: '340,000' },
	{ key: 'rent', label: 'Rent, whole house', prefix: '$', suffix: '/mo', placeholder: '1,900' },
	{ key: 'beds', label: 'Bedrooms', prefix: '', suffix: 'beds', placeholder: '6' },
	{ key: 'roomRent', label: 'Rent for one room', prefix: '$', suffix: '/mo', placeholder: '750' },
	{ key: 'down', label: 'Down payment', prefix: '', suffix: '%', placeholder: '25' },
	{ key: 'rate', label: 'Interest rate', prefix: '', suffix: '%', placeholder: '6.75' },
	{ key: 'tax', label: 'Property tax', prefix: '$', suffix: '/mo', placeholder: '150' },
	{ key: 'ins', label: 'Insurance', prefix: '$', suffix: '/mo', placeholder: '120' }
];

/** What a blank field becomes. Every one is listed under the result. */
export const dealDefaults = {
	down: 25,
	rate: 6.75,
	tax: estimates.tax,
	ins: estimates.ins,
	refiLtv: 75, // most cash-out refis lend 75% of the after-repair value
	buyCosts: 2, // closing costs to buy, % of price
	sellCosts: 8, // agent fees and closing to sell, % of sale price
	holdMonths: 6, // a typical flip holds about six months
	holdingRate: 1, // holding costs run about 1% of the price a month
	roomUtilities: 60, // utilities and internet you pay per room, $ a month
	roomReserve: 20, // repairs, vacancy and turnover by the room, % of rent (vs 15% whole-house)
	flipMargin: 10, // most flippers want profit of 10% of the sale price
	rentFloor: 100 // cash flow under $100/mo is "close", not "works"
};

/** How each strategy reads in a sentence. */
const phrases = {
	rental: 'as a rental',
	rooms: 'rented by the room',
	brrrr: 'as a BRRRR',
	flip: 'as a flip'
};

const n = (v) => (v === '' || v == null ? NaN : Number(v));
const has = (v) => Number.isFinite(n(v)) && n(v) > 0;
const blank = (v) => v === '' || v == null;
const perMonth = (amount) => `${money(amount)}/mo`;

/** The tax and insurance the cash flow math will use, and whether they were estimated. */
function carrying(values) {
	return {
		tax: blank(values.tax) ? '' : values.tax,
		ins: blank(values.ins) ? '' : values.ins
	};
}

function loanTerms(values) {
	return {
		down:
			has(values.down) || values.down === '0' ? String(n(values.down)) : String(dealDefaults.down),
		rate: has(values.rate) ? String(n(values.rate)) : String(dealDefaults.rate)
	};
}

/** The down payment as a fraction, matching what cashFlow() lends against. */
function downFraction(values) {
	return Number(loanTerms(values).down) / 100;
}

const rehabOf = (values) => (has(values.rehab) ? n(values.rehab) : 0);

/**
 * The shared yardstick: the yearly return on cash in. `yearly` is the dollars it makes in a
 * year (a flip's profit, annualized over the hold). Cash in of zero or less with money still
 * coming in is every dollar back: an infinite return, which ranks first.
 */
function returnOn(cashIn, yearly) {
	if (cashIn <= 0) return yearly >= 0 ? Infinity : -Infinity;
	return yearly / cashIn;
}

/** "18% a year on $66,000", or "All your cash back" for an infinite return. */
export function returnLabel(s) {
	if (s.returnRate === Infinity) return 'All your cash back, and it still pays';
	if (s.returnRate === -Infinity) return 'All your cash back, but the rent doesn’t cover the loan';
	const pct = Math.round(s.returnRate * 1000) / 10;
	return `${pct}% a year on ${money(s.cashIn)}`;
}

function missing(id, name, needs) {
	return { id, name, verdict: 'missing', figure: '', why: `Add ${needs} to check this.` };
}

function rental(values) {
	const name = 'Long-term rental';
	if (!has(values.price) || !has(values.rent)) {
		return missing('rental', name, !has(values.price) ? 'the price' : 'the rent');
	}
	const r = cashFlow({
		price: values.price,
		rent: values.rent,
		...loanTerms(values),
		...carrying(values)
	});
	const verdict = r.cashFlow >= dealDefaults.rentFloor ? 'works' : r.cashFlow >= 0 ? 'close' : 'no';
	const price = n(values.price);
	const cashIn =
		price * downFraction(values) + price * (dealDefaults.buyCosts / 100) + rehabOf(values);
	return {
		id: 'rental',
		name,
		verdict,
		figure: `${perMonth(r.cashFlow)} after every bill`,
		value: r.cashFlow,
		cashIn,
		yearly: r.cashFlow * 12,
		returnRate: returnOn(cashIn, r.cashFlow * 12),
		why:
			verdict === 'no'
				? `Rent is ${money(-r.cashFlow)} a month short of the mortgage, tax, insurance and repairs.`
				: verdict === 'close'
					? 'It pays its bills, with almost nothing left over.'
					: 'Rent covers the mortgage, tax, insurance and 15% for repairs and vacancy.'
	};
}

function rooms(values) {
	const name = 'Rent by the room';
	if (!has(values.price)) return missing('rooms', name, 'the price');
	if (!has(values.beds)) return missing('rooms', name, 'the bedrooms');
	if (!has(values.roomRent)) return missing('rooms', name, 'what one room rents for');
	const beds = Math.floor(n(values.beds));
	if (beds < 3) {
		return {
			id: 'rooms',
			name,
			verdict: 'no',
			figure: `${beds} bed${beds === 1 ? '' : 's'}`,
			why: 'Renting by the room needs at least 3 bedrooms to beat renting the whole house.'
		};
	}
	const income = beds * n(values.roomRent);
	const base = cashFlow({
		price: values.price,
		rent: String(income),
		...loanTerms(values),
		...carrying(values)
	});
	const extraReserve = income * ((dealDefaults.roomReserve - 15) / 100);
	const utilities = beds * dealDefaults.roomUtilities;
	const flow = base.cashFlow - extraReserve - utilities;
	const verdict = flow >= dealDefaults.rentFloor ? 'works' : flow >= 0 ? 'close' : 'no';
	const price = n(values.price);
	const cashIn =
		price * downFraction(values) + price * (dealDefaults.buyCosts / 100) + rehabOf(values);
	return {
		id: 'rooms',
		name,
		verdict,
		figure: `${perMonth(flow)} with ${beds} rooms at ${money(n(values.roomRent))}`,
		value: flow,
		cashIn,
		yearly: flow * 12,
		returnRate: returnOn(cashIn, flow * 12),
		why:
			verdict === 'no'
				? `${beds} rooms bring ${perMonth(income)}, still ${money(-flow)} short after utilities and turnover.`
				: `${beds} rooms bring ${perMonth(income)}, after you pay utilities and plan for more turnover.`
	};
}

function brrrr(values) {
	const name = 'BRRRR';
	if (!has(values.price)) return missing('brrrr', name, 'the price');
	if (!has(values.arv)) return missing('brrrr', name, 'the value after rehab');
	if (!has(values.rent)) return missing('brrrr', name, 'the rent');
	const price = n(values.price);
	const rehab = has(values.rehab) ? n(values.rehab) : 0;
	const cashIn = price + rehab + price * (dealDefaults.buyCosts / 100);
	const loan = n(values.arv) * (dealDefaults.refiLtv / 100);
	const leftIn = cashIn - loan;
	const { rate } = loanTerms(values);
	const { tax, ins } = carrying(values);
	const rent = n(values.rent);
	const flow =
		rent -
		mortgagePayment(loan, Number(rate)) -
		(blank(tax) ? dealDefaults.tax : Number(tax)) -
		(blank(ins) ? dealDefaults.ins : Number(ins)) -
		rent * 0.15;
	const allOut = leftIn <= cashIn * 0.1;
	const verdict = flow < 0 ? 'no' : allOut ? 'works' : 'close';
	return {
		id: 'brrrr',
		name,
		verdict,
		figure:
			leftIn <= 0
				? `${money(-leftIn)} back at the refi`
				: `${money(leftIn)} stays in after the refi`,
		value: -leftIn,
		cashIn: leftIn,
		yearly: flow * 12,
		returnRate: returnOn(leftIn, flow * 12),
		why:
			flow < 0
				? `After a ${dealDefaults.refiLtv}% refi, rent is ${money(-flow)} a month short of the new loan.`
				: allOut
					? `You get your cash back and it still makes ${perMonth(flow)} on the new loan.`
					: `It makes ${perMonth(flow)} after the refi, but ${money(leftIn)} of your cash stays in.`
	};
}

function flip(values) {
	const name = 'Fix and flip';
	if (!has(values.price)) return missing('flip', name, 'the price');
	if (!has(values.arv)) return missing('flip', name, 'the value after rehab');
	const price = n(values.price);
	const arv = n(values.arv);
	const rehab = has(values.rehab) ? n(values.rehab) : 0;
	const closing = price * (dealDefaults.buyCosts / 100) + arv * (dealDefaults.sellCosts / 100);
	const holding = price * (dealDefaults.holdingRate / 100) * dealDefaults.holdMonths;
	const profit = arv - price - rehab - closing - holding;
	const target = arv * (dealDefaults.flipMargin / 100);
	const maxOffer = arv * 0.7 - rehab;
	const verdict = profit >= target ? 'works' : profit > 0 ? 'close' : 'no';
	const cashIn = price + rehab + price * (dealDefaults.buyCosts / 100) + holding;
	const yearly = profit * (12 / dealDefaults.holdMonths);
	const offer =
		maxOffer > 0 && maxOffer < price ? ` The 70% rule says pay ${money(maxOffer)} or less.` : '';
	return {
		id: 'flip',
		name,
		verdict,
		figure: profit >= 0 ? `${money(profit)} profit` : `${money(-profit)} loss`,
		value: profit,
		cashIn,
		yearly,
		returnRate: returnOn(cashIn, yearly),
		why:
			(verdict === 'no'
				? `It loses ${money(-profit)} after fees and ${dealDefaults.holdMonths} months of holding.`
				: verdict === 'close'
					? `${money(profit)} is under the ${dealDefaults.flipMargin}% of sale price (${money(target)}) most flippers want.`
					: `Clears ${dealDefaults.flipMargin}% of the sale price after fees and ${dealDefaults.holdMonths} months of holding.`) +
			(verdict === 'works' ? '' : offer)
	};
}

function list(items) {
	if (items.length < 2) return items.join('');
	return `${items.slice(0, -1).join(', ')} or ${items[items.length - 1]}`;
}

/**
 * Leads with the most profitable way, by return on cash: "Most profitable rented by the room:
 * 18% a year on your cash. Next best as a rental, 6%." Strategies arrive ranked.
 */
export function dealSummary(strategies, values = {}) {
	const ranked = strategies.filter((s) => s.verdict !== 'missing');
	if (!ranked.length) {
		return has(values.price)
			? 'Add the rent or the value after rehab to get a verdict.'
			: 'Add a price to start.';
	}
	const [best, next] = ranked;
	const rate = (s) =>
		s.returnRate === Infinity ? 'all your cash back' : `${Math.round(s.returnRate * 100)}%`;
	if (best.returnRate < 0 || best.verdict === 'no') {
		return `Loses money every way we checked at these numbers. Closest ${phrases[best.id]}: ${best.figure}.`;
	}
	const lead =
		best.returnRate === Infinity
			? `Most profitable ${phrases[best.id]}: you get all your cash back and it still pays.`
			: `Most profitable ${phrases[best.id]}: ${rate(best)} a year on your cash.`;
	if (!next || next.verdict === 'no' || next.returnRate < 0) return lead;
	return `${lead} Next best ${phrases[next.id]}, ${rate(next)}.`;
}

/** One sentence by verdict: "Doesn't work as a flip, but works rented by the room." */
export function verdictSummary(strategies, values = {}) {
	const of = (verdict) => strategies.filter((s) => s.verdict === verdict);
	const works = of('works');
	const no = of('no');
	const close = of('close');
	if (!works.length && !no.length && !close.length) {
		return has(values.price)
			? 'Add the rent or the value after rehab to get a verdict.'
			: 'Add a price to start.';
	}
	const worksText = works.map((s) => phrases[s.id]).join(' and ');
	const noText = list(no.map((s) => phrases[s.id]));
	if (works.length && no.length) return `Doesn’t work ${noText}, but works ${worksText}.`;
	if (works.length) return `Works ${worksText}.`;
	if (close.length) {
		const best = close[0];
		return `${no.length ? `Doesn’t work ${noText}. ` : ''}Closest ${phrases[best.id]}: ${best.figure}.`;
	}
	return `Doesn’t work ${noText} at these numbers.`;
}

/** The defaults this run leaned on, for the line under the result. */
export function dealAssumptions(values, strategies) {
	const used = new Set(strategies.filter((s) => s.verdict !== 'missing').map((s) => s.id));
	const out = [];
	const financed = used.has('rental') || used.has('rooms') || used.has('brrrr');
	if (financed && !has(values.rate)) out.push(`${dealDefaults.rate}% rate, 30-year fixed`);
	if ((used.has('rental') || used.has('rooms')) && blank(values.down))
		out.push(`${dealDefaults.down}% down`);
	if (financed && blank(values.tax)) out.push(`${perMonth(dealDefaults.tax)} tax`);
	if (financed && blank(values.ins)) out.push(`${perMonth(dealDefaults.ins)} insurance`);
	if (financed) out.push('15% of rent for repairs and vacancy');
	if (used.has('rooms')) {
		out.push(
			`${perMonth(dealDefaults.roomUtilities)} utilities per room, ${dealDefaults.roomReserve}% for turnover`
		);
	}
	if (used.has('brrrr')) out.push(`${dealDefaults.refiLtv}% refi`);
	if (used.has('brrrr') || used.has('flip')) out.push(`${dealDefaults.buyCosts}% to buy`);
	if (used.has('flip')) {
		out.push(
			`${dealDefaults.sellCosts}% to sell, ${dealDefaults.holdMonths} months held at ${dealDefaults.holdingRate}% a month`
		);
	}
	if (blank(values.rehab)) out.push('no rehab');
	if (used.has('flip')) out.push('the flip is bought in cash; its profit counted per year of holding');
	return out;
}

/**
 * Run every strategy and rank them by return on cash, most profitable first. A strategy
 * that loses money ranks under one that doesn't; ones missing a number go last.
 */
export function dealCheck(values) {
	const all = [rental(values), rooms(values), brrrr(values), flip(values)];
	const strategies = all.sort((a, b) => {
		if ((a.verdict === 'missing') !== (b.verdict === 'missing')) return a.verdict === 'missing' ? 1 : -1;
		if ((a.verdict === 'no') !== (b.verdict === 'no')) return a.verdict === 'no' ? 1 : -1;
		return (b.returnRate ?? -Infinity) - (a.returnRate ?? -Infinity);
	});
	const best = strategies[0]?.verdict === 'works' || strategies[0]?.verdict === 'close' ? strategies[0].id : '';
	return {
		strategies,
		best,
		summary: dealSummary(strategies, values),
		assumptions: dealAssumptions(values, strategies),
		ran: strategies.some((s) => s.verdict !== 'missing')
	};
}
