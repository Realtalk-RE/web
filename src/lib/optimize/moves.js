import {
	cashIn,
	costsOf,
	countOf,
	debtOf,
	isKnown,
	loanPart,
	loanPayments,
	percent,
	signedUsd,
	spentOn,
	usd
} from '#lib/doors/numbers.js';
import { paymentOn, typicalInsurance, typicalTax } from '#lib/doors/suggest.js';
import { assetOf } from '#lib/doors/assets.js';
import { townOf } from '#lib/doors/places.js';
import {
	EMPTY_MONTHS_PERCENT,
	FACELIFT_PER_BEDROOM,
	BUYING_COSTS,
	FEW_OPTIONS,
	HACK_DOWN,
	HELOC_RATE,
	HELOC_SHARE,
	LOAN_COSTS,
	LOW_RETURN,
	LOAN_MONTHS,
	LONGEST_PAYBACK,
	MEDIUM_TERM,
	NEXT_RETURN,
	BUILD_COST,
	REFI_SHARE,
	RESERVE_MONTHS,
	SELLING_COSTS,
	SHORT_TERM,
	SMALLEST_GAIN,
	SMALLEST_HELOC
} from './assumptions.js';
import {
	copyHouse,
	furnishedFor,
	isFalling,
	isFurnished,
	marketGap,
	rentShareSpent,
	roomToAdd,
	waysToRent
} from './area.js';
import { debtsOf } from './payoff.js';

export const GOALS = [
	{ id: 'cash', label: 'More cash flow', best: 'Best for cash flow' },
	{ id: 'wealth', label: 'Build wealth', best: 'Best for building wealth' },
	{ id: 'risk', label: 'Lower my risk', best: 'Best for lowering risk' }
];

export const TIERS = ['Quick wins', 'Worth looking into', 'Big impact'];

const EFFORT = {
	rent: { rank: 1, time: 'One letter at your next renewal' },
	insurance: { rank: 2, time: 'A phone call' },
	manager: { rank: 3, time: 'A phone call' },
	tax: { rank: 4, time: 'An appeal form' },
	vacancy: { rank: 5, time: '' },
	reserve: { rank: 6, time: '' },
	snowball: { rank: 11, time: '' },
	review: { rank: 7, time: 'A phone call' },
	listing: { rank: 8, time: 'An afternoon' },
	photos: { rank: 9, time: 'A day or two' },
	amenities: { rank: 11, time: 'A few weeks' },
	facelift: { rank: 12, time: 'A few weeks of work' },
	refinance: { rank: 13, time: 'About 30 to 45 days' },
	heloc: { rank: 14, time: 'A few weeks to set up' },
	cashout: { rank: 14, time: 'About 30 to 45 days' },
	furnish: { rank: 15, time: 'Starts when the lease ends' },
	space: { rank: 16, time: 'A few months of work' },
	payoff: { rank: 17, time: 'One payment, if you have the cash' },
	area: { rank: 18, time: '' },
	moveout: { rank: 19, time: 'A move and a new lease' },
	nexthack: { rank: 20, time: 'A few months' },
	next: { rank: 20, time: '' },
	sell: { rank: 21, time: 'A few months' },
	swap: { rank: 22, time: 'Up to 6 months' }
};
const NO_NUMBERS = [
	'moveout',
	'nexthack',
	'insurance',
	'heloc',
	'review',
	'listing',
	'photos',
	'amenities'
];
const LAST_QUICK_WIN = 10;
const LAST_WORTH_A_LOOK = 20;

export function tierOf(move) {
	const { rank } = EFFORT[move.type];
	return rank < LAST_QUICK_WIN ? 0 : rank < LAST_WORTH_A_LOOK ? 1 : 2;
}
export const timeFor = (move) => move.time ?? EFFORT[move.type].time;
const easiestFirst = (a, b) =>
	EFFORT[a.type].rank - EFFORT[b.type].rank || (b.gain || 0) - (a.gain || 0);

export const bestOf = (moves, goal) =>
	[...moves].sort((a, b) => b.score[goal] - a.score[goal])[0] ?? null;
export const isOption = (move) =>
	!!move.houseId && (!!move.apply || NO_NUMBERS.includes(move.type));

const rateText = (rate) => `${rate.toFixed(2)}%`;
const range = ([low, high]) => `${usd(low)} to ${usd(high)}`;
export const rangeText = range;
const isHeloc = (loan) => /heloc/i.test(`${loan.kind} ${loan.type}`);
const canChange = (loan) => /heloc|adjust/i.test(`${loan.kind} ${loan.type}`);
const listOf = (names) =>
	names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

function rentMove({ house, area, costs, use }) {
	if (!['', 'ltr', 'househack'].includes(use)) return null;
	const market = area?.rent;
	if (!market || market - house.rent < house.rent * 0.04) return null;
	const extra = market - house.rent;
	const kept = Math.round(extra * rentShareSpent(house));
	const gain = extra - kept;
	const size = house.size?.beds ? `${house.size.beds}-bedroom ` : '';
	return {
		type: 'rent',
		title: `Raise the rent to ${usd(market)}${house.leaseEnds ? ' at renewal' : ''}`,
		short: `Raise the rent by ${usd(extra)}`,
		fact: `Market rent ${usd(market)}, you charge ${usd(house.rent)}`,
		why: `Market rent for a ${size}home your size in your neighborhood is about ${usd(market)}. You charge ${usd(house.rent)}, so you can raise it by about ${usd(extra)}. ${kept ? `After ${house.costs.management ? 'management and ' : ''}set-asides, that` : 'That'} adds about ${usd(gain)} a month.`,
		after: [
			house.leaseEnds
				? `The lease renews ${house.leaseEnds}, which is the natural time to do it.`
				: '',
			costs.cashFlow < 0 ? 'It won’t fix this house on its own, but it narrows the loss.' : ''
		]
			.filter(Boolean)
			.join(' '),
		gain,
		cash: 0,
		rows: [
			['Rent today', usd(house.rent)],
			['Market rent', usd(market)],
			['Extra rent', signedUsd(extra)],
			...(kept ? [['Management and set-asides on the extra rent', usd(-kept)]] : []),
			['Added cash flow / mo', signedUsd(gain)]
		],
		note: 'Check the lease and local limits on rent increases first.',
		score: { cash: gain, wealth: gain, risk: gain / 4 },
		changesRent: true,
		apply: (copy) => {
			copy.rent = market;
		}
	};
}

function sellMove({ house, costs, debt, use }) {
	if (use === 'househack') return null;
	const loss = -costs.cashFlow;
	if (loss <= 100) return null;
	const spent = rentShareSpent(house);
	const breakEven = Math.ceil((costs.total - house.rent * spent) / (1 - spent));
	const left = Math.round(house.value * (1 - SELLING_COSTS) - debt);
	const years = left < 0 ? -left / (loss * 12) : 0;
	return {
		type: 'sell',
		title: 'Think about selling this one',
		short: 'Sell it',
		fact: `Loses ${usd(loss * 12)} a year`,
		why: `It loses ${usd(loss)} a month, or ${usd(loss * 12)} a year. It would need ${usd(breakEven)} in rent to break even. ${
			left < 0
				? `Selling now means bringing about ${usd(-left)} to closing, the same as ${years.toFixed(1)} years of losses.`
				: `Selling now could leave you about ${usd(left)} before taxes.`
		}`,
		gain: loss,
		cash: -left,
		rows: [
			['Value today', usd(house.value)],
			['Selling costs, about 7%', usd(-house.value * SELLING_COSTS)],
			['Loans to pay off', usd(-debt)],
			[
				left < 0 ? 'Cash you’d bring to closing' : 'Cash you’d keep, before taxes',
				usd(Math.abs(left))
			],
			['Monthly loss that would stop', usd(loss)]
		],
		note: 'This leaves out taxes and any growth in value if you keep it. Talk to a tax professional before selling.',
		verb: 'Try selling it',
		changesLoan: true,
		endsIt: true,
		score: { cash: loss * 0.9, wealth: 500, risk: 700 },
		apply: (copy) => {
			copy.sold = true;
		}
	};
}

function payoffMove({ house }, loan, index, payment) {
	const name = isHeloc(loan) ? 'HELOC' : 'loan';
	const costliest =
		house.loans.length > 1 && house.loans.every((other) => (other.rate ?? 0) <= loan.rate);
	return {
		type: 'payoff',
		key: index,
		title: `Pay off the ${rateText(loan.rate)} ${name}`,
		short: `Pay off the ${rateText(loan.rate)} ${name}`,
		fact: `${usd(loan.balance)} balance at ${rateText(loan.rate)}`,
		why: `${costliest ? 'It’s the most expensive money in this house, and the' : 'The'} rate can change. Every $10,000 you pay down saves about ${usd(loan.rate * 100)} a year in interest. Paying it all off frees up ${usd(payment)} a month.`,
		gain: payment,
		cash: loan.balance,
		rows: [
			['Balance', usd(loan.balance)],
			['Rate', rateText(loan.rate)],
			['Interest / yr at today’s balance', usd((loan.balance * loan.rate) / 100)],
			['Payment that would stop / mo', usd(payment)]
		],
		note: 'Keep enough cash in reserve before paying down a loan.',
		changesLoan: true,
		score: { cash: payment / 6, wealth: 600, risk: 800 },
		apply: (copy) => {
			copy.loans = copy.loans.filter((_, i) => i !== index);
		}
	};
}

function refinanceMove({ rate, use }, loan, index, payment) {
	const next = Math.round(paymentOn(loan.balance, rate.percent, LOAN_MONTHS));
	const gain = payment - next;
	const cost = Math.round(loan.balance * LOAN_COSTS);
	if (gain < 50) return null;
	const today = rateText(rate.percent);
	return {
		type: 'refinance',
		key: index,
		title: `Refinance at ${today} for 30 years`,
		short: `Refinance at ${today}`,
		fact: `You pay ${rateText(loan.rate)}, ${rate.live ? 'today’s rate is' : 'we checked it against'} ${today}`,
		why: `You pay ${rateText(loan.rate)}. At ${today}, the payment would drop by about ${usd(gain)} a month and cover the cost in ${Math.ceil(cost / gain)} months.`,
		gain,
		cash: cost,
		rows: [
			['Payment today', usd(payment)],
			[`New payment at ${today}`, usd(next)],
			['Estimated cost, 3%', usd(cost)],
			['Savings / mo', usd(gain)]
		],
		note: `${rate.note} A new 30-year loan can cost more interest overall, even with a lower payment.${use === 'househack' ? ' You live here, so ask about owner-occupied loans, which often have lower rates.' : ''}`,
		changesLoan: true,
		score: { cash: gain, wealth: gain, risk: gain / 2 },
		apply: (copy) => {
			copy.loans[index] = {
				...copy.loans[index],
				rate: rate.percent,
				payment: next,
				escrow: false
			};
		}
	};
}

function loanMoves(facts) {
	const { house, rate, use } = facts;
	return house.loans.map((loan, index) => {
		const payment = Math.round(loanPart(loan, house.costs) || 0);
		if (!loan.rate || !loan.balance || !payment) return null;
		if (isHeloc(loan) || (canChange(loan) && loan.rate >= 7.5))
			return payoffMove(facts, loan, index, payment);
		if (use !== 'commercial' && loan.rate >= rate.percent + 0.75 && !/seller/i.test(loan.type))
			return refinanceMove(facts, loan, index, payment);
		return null;
	});
}

function swapMove({ house, costs, debt, equity, onEquity, use }) {
	if (use === 'househack') return null;
	if (onEquity === null || onEquity >= LOW_RETURN) return null;
	const moved = Math.round(house.value * (1 - SELLING_COSTS) - debt);
	const cashFlow = Math.round((moved * NEXT_RETURN) / 12);
	const gain = cashFlow - costs.cashFlow;
	if (moved <= 0) return null;
	const earns = `${onEquity < 0 ? 'loses' : 'earns'} ${percent(Math.abs(onEquity))} a year`;
	const toMatch = percent((costs.cashFlow * 12) / moved);
	return {
		type: 'swap',
		title: 'Sell and 1031 into something better',
		short: 'Sell and 1031',
		fact: `${usd(equity)} of equity ${earns}`,
		why: `You have ${usd(equity)} of equity here, and it ${earns}. We look for at least ${percent(LOW_RETURN)}. After selling costs you’d have about ${usd(moved)} to move. ${
			gain > 0
				? `If the next property earned ${percent(NEXT_RETURN)} on that money, you’d make about ${usd(cashFlow)} a month instead of ${usd(costs.cashFlow)}.`
				: `The next property would have to earn more than ${toMatch} on that money to beat what this one makes, so only swap if you find one that does.`
		} A 1031 exchange can put off the tax on the sale. You get 45 days to pick the next property and 180 days to close.`,
		gain,
		cash: 0,
		rows: [
			['Value today', usd(house.value)],
			['Selling costs, about 7%', usd(-house.value * SELLING_COSTS)],
			['Loans to pay off', usd(-debt)],
			['Money to move into the next one', usd(moved)],
			[`Cash flow there at ${percent(NEXT_RETURN)} / mo`, usd(cashFlow)],
			['Added cash flow / mo', signedUsd(gain)]
		],
		note: `${percent(NEXT_RETURN)} is an example, not a promise. To put off all the tax, the next property generally has to cost at least as much as this one sells for, with all the money moved over. Talk to a CPA before you list it.`,
		verb: 'Try this swap',
		changesLoan: true,
		endsIt: true,
		score: { cash: gain * 0.6, wealth: 1000, risk: 60 },
		apply: (copy) => {
			copy.swapped = { cashFlow, equity: moved };
		}
	};
}

function cashOutMove({ house, area, costs, debt, rate, use }) {
	if (use === 'commercial' || debt >= house.value * 0.6) return null;
	const loan = Math.round(house.value * REFI_SHARE);
	const cost = Math.round(loan * LOAN_COSTS);
	const cash = loan - debt - cost;
	const next = Math.round(paymentOn(loan, rate.percent, LOAN_MONTHS));
	const old = Math.round(loanPayments(house));
	const gain = old - next;
	if (cash < 25000 || costs.cashFlow + gain < 0) return null;
	const low = house.loans.map((l) => l.rate).filter((r) => r !== null && r < rate.percent - 1);
	return {
		type: 'cashout',
		title: `Pull out ${usd(cash)} with a cash-out refinance`,
		short: 'Cash-out refinance',
		fact: debt
			? `You owe ${Math.round((debt / house.value) * 100)}% of its value`
			: `No loan on a ${usd(house.value)} house`,
		why: [
			debt
				? `You owe ${Math.round((debt / house.value) * 100)}% of what this house is worth.`
				: 'This house has no loan.',
			`A new 30-year loan at ${rateText(rate.percent)} would ${debt ? 'replace what you owe and ' : ''}leave you about ${usd(cash)} to buy again, fix up a house or pay off debt. The house would still make ${usd(costs.cashFlow + gain)} a month.`,
			low.length ? `You’d be giving up a ${rateText(Math.min(...low))} rate to do it.` : '',
			isFalling(area)
				? 'Values in this area are falling, so borrowing this much leaves less cushion.'
				: ''
		]
			.filter(Boolean)
			.join(' '),
		gain,
		cash: -cash,
		rows: [
			['New loan, 75% of value', usd(loan)],
			['Rate and term', `${rateText(rate.percent)}, 30 years`],
			['Loans to pay off', usd(-debt)],
			['Estimated cost, 3%', usd(-cost)],
			['Payment today', usd(old)],
			['New payment', usd(next)],
			['Cash to you', usd(cash)]
		],
		note: `${rate.note} You’d owe more on the house, and the lender decides the final rate and amount.`,
		changesLoan: true,
		score: { cash: gain, wealth: 950, risk: -50 },
		apply: (copy) => {
			copy.loans = [
				{
					kind: 'Mortgage',
					type: '30-yr fixed',
					servicer: 'New lender',
					rate: rate.percent,
					balance: loan,
					payment: next,
					escrow: false
				}
			];
		}
	};
}

export const unitRentGuess = ({ rent, units }) =>
	rent > 0 && units > 1 ? Math.round(rent / (units - 1) / 10) * 10 : null;

function moveOutMove({ house, costs, use }) {
	if (use !== 'househack') return null;
	const unit = house.unitRent || 0;
	const rent = house.rent + unit;
	const after = costsOf({ ...house, rent }).cashFlow;
	const gain = after - costs.cashFlow;
	return {
		type: 'moveout',
		title: 'Move out and rent the part you live in',
		short: 'Move out and rent your unit',
		fact: unit ? `Your unit could rent for ${usd(unit)}` : 'The part you live in brings in no rent',
		why: [
			'When you’re ready to move, keep this house and rent out the part you live in.',
			unit
				? `At ${usd(unit)} a month for your unit, this house would bring in ${usd(rent)} a month instead of ${usd(house.rent)}.`
				: 'Tell us what it could rent for and we’ll add it to your rental income.'
		].join(' '),
		gain: unit ? gain : undefined,
		cash: 0,
		price: 'Plus the cost of your next home',
		worth: 'Add the rent',
		extra: 'unitRent',
		rows: unit
			? [
					['Rent today / mo', usd(house.rent)],
					['Market rent for your unit / mo', usd(unit)],
					['Rent after you move / mo', usd(rent)],
					['Added costs that rise with rent / mo', usd(unit - gain)],
					['Added cash flow / mo', signedUsd(gain)]
				]
			: [],
		note: 'This leaves out what you’ll pay to live somewhere else. Many owner-occupied loans ask you to live in the home for at least a year, so check yours first. Tell your insurance company before you move. Once you’ve moved, update the rent and asset type in My doors.',
		changesRent: true,
		score: { cash: unit ? gain : 6, wealth: 930, risk: 20 },
		apply: unit
			? (copy) => {
					copy.rent += unit;
				}
			: undefined
	};
}

function nextHackMove(house, moves, houses) {
	const needed = Math.round(house.value * (HACK_DOWN + BUYING_COSTS));
	const source = moves
		.filter(({ type, line }) => type === 'heloc' && line >= needed)
		.sort((a, b) => b.line - a.line)[0];
	const from = source && houses.find(({ id }) => id === source.houseId).address;
	return {
		type: 'nexthack',
		title: 'Buy your next house hack',
		short: 'Buy your next house hack',
		fact: source ? `You may have the equity at ${from}` : 'If you have cash available',
		why: [
			source
				? `A HELOC on ${from} could give you up to about ${usd(source.line)} to work with.`
				: 'If you have cash available, you can do this again.',
			`A house hack at this home’s value of ${usd(house.value)} would take about ${usd(needed)} with ${HACK_DOWN * 100}% down.`,
			'Look for one you can improve. Buying below market, fixing it up, or adding a bedroom or unit can force equity. Renting the extra space and raising low rents can force cash flow.',
			'Live in it while you do the work, then move out and repeat.'
		].join(' '),
		worth: 'Builds equity',
		price: `About ${usd(needed)} plus repairs`,
		rows: [
			['Example price, same as this home', usd(house.value)],
			[`Down payment, ${HACK_DOWN * 100}%`, usd(house.value * HACK_DOWN)],
			[`Closing costs, about ${BUYING_COSTS * 100}%`, usd(house.value * BUYING_COSTS)],
			['Cash to buy it', usd(needed)]
		],
		note: `${HACK_DOWN * 100}% down is an example for a home you’ll live in. What you qualify for depends on the lender and the property. Leave room for repairs and reserves.${source ? ' Money you borrow from a HELOC adds a payment.' : ''}`,
		score: { cash: 4, wealth: 970, risk: -40 }
	};
}

function helocMove({ house, area, costs, debt, rate, use }) {
	if (use === 'commercial' || debt >= house.value * 0.6 || house.loans.some(isHeloc)) return null;
	if (costs.cashFlow < 0 && use !== 'househack') return null;
	const line = Math.floor((house.value * HELOC_SHARE - debt) / 1000) * 1000;
	if (line < SMALLEST_HELOC) return null;
	const monthly = (amount) => Math.round((amount * HELOC_RATE) / 1200);
	const low = house.loans.map((loan) => loan.rate).filter((n) => n !== null && n < rate.percent);
	return {
		type: 'heloc',
		title: `Open a HELOC for up to ${usd(line)}`,
		short: 'Open a HELOC',
		line,
		fact: debt
			? `You owe ${Math.round((debt / house.value) * 100)}% of its value`
			: `No loan on a ${usd(house.value)} house`,
		why: [
			`You have ${usd(house.value - debt)} of equity here. A HELOC lets you borrow against it when you need it, for a down payment, repairs or a rehab, and you only pay interest on what you use.`,
			low.length ? `You’d also keep your ${rateText(Math.min(...low))} loan.` : '',
			`At ${rateText(HELOC_RATE)}, every $10,000 you use costs about ${usd(monthly(10000))} a month.`,
			costs.cashFlow > 0
				? `This house’s cash flow could cover the interest on about ${usd(Math.min(line, Math.floor((costs.cashFlow * 1200) / HELOC_RATE / 1000) * 1000))}.`
				: '',
			isFalling(area) ? 'Values in this area are falling, so leave yourself extra cushion.' : ''
		]
			.filter(Boolean)
			.join(' '),
		worth: `Up to ${usd(line)}`,
		price: 'You pay only on what you use',
		rows: [
			['Value today', usd(house.value)],
			[`Most you could owe, ${HELOC_SHARE * 100}% of value`, usd(house.value * HELOC_SHARE)],
			['Loans on it now', usd(-debt)],
			['HELOC limit', usd(line)],
			['Interest / mo on $50,000', usd(monthly(50000))],
			['Interest / mo if you used it all', usd(monthly(line))]
		],
		note: `The ${rateText(HELOC_RATE)} rate is an example, not an offer, and HELOC rates can go up. The house secures the loan, so missed payments put it at risk. Not every lender offers HELOCs on rentals, and the lender decides your limit.`,
		score: { cash: 5, wealth: low.length ? 960 : 900, risk: -30 }
	};
}

const STAY_TIPS = [
	{
		type: 'review',
		title: 'Have Coast to Coast Getaways review this property',
		short: 'Get a property review',
		price: 'Ask what a review costs',
		why: 'Someone who manages furnished rentals can look at your home, listing, prices and reviews, then tell you what’s holding it back.'
	},
	{
		type: 'listing',
		title: 'Improve the listing',
		short: 'Improve the listing',
		fact: {
			str: 'Title, description, prices and minimum stay',
			mtr: 'Title, description, price and where it’s listed'
		},
		price: 'No cash needed',
		why: {
			str: 'Lead with what makes the home special, list every amenity, and check your nightly prices and minimum stay against similar homes nearby.',
			mtr: 'Lead with what longer guests care about, like the workspace, parking, laundry and distance to the nearest hospital. Check your price against similar homes, and list it where traveling nurses and relocating workers look.'
		}
	},
	{
		type: 'photos',
		title: 'Get better photos',
		short: 'Get better photos',
		fact: 'Photos are the first thing guests see',
		price: 'Cost of a photographer',
		why: 'Hire a photographer who shoots rentals. Stage each room, shoot in daylight, and put your best photo first.'
	},
	{
		type: 'amenities',
		title: 'Add amenities guests will pay for',
		short: 'Add amenities',
		fact: {
			str: 'Like a hot tub, fire pit or game room',
			mtr: 'Like a desk, fast Wi-Fi and a washer and dryer'
		},
		price: 'Cost depends on what you add',
		why: {
			str: 'A hot tub, fire pit, game room or kids’ gear can set the home apart. See what the busiest homes near you have that yours doesn’t, and start there.',
			mtr: 'Longer guests want a real desk, fast Wi-Fi, a washer and dryer, a stocked kitchen and parking. Add whatever is missing first.'
		}
	}
];

function stayMoves({ house, area, costs, use }) {
	const gap = marketGap(house, area);
	if (!gap) return [];
	const losing = costs.cashFlow < 0;
	if (gap.known ? gap.gain < SMALLEST_GAIN : !losing) return [];
	const pick = (words) => words?.[use] ?? words;
	const numbers = gap.known
		? `This home brings in ${usd(house.rent)} a month. ${gap.says}`
		: `This home loses ${usd(-costs.cashFlow)} a month.`;
	return STAY_TIPS.map((tip) => ({
		type: tip.type,
		title: tip.title,
		short: tip.short,
		fact:
			pick(tip.fact) ??
			(gap.known
				? `Brings in ${usd(house.rent)} a month, ${gap.level} ${usd(gap.target)}`
				: `Loses ${usd(-costs.cashFlow)} a month`),
		why: `${numbers} ${pick(tip.why)}`,
		after: gap.known
			? `Closing that gap would add about ${usd(gap.gain)} a month.`
			: house.size?.beds
				? 'We don’t have furnished rental income for this area, so we can’t estimate the gain.'
				: 'Add the number of bedrooms and we can compare it with similar rentals nearby.',
		worth: gap.known && tip.type === 'review' ? `Up to ${usd(gap.gain)} / mo` : 'Could earn more',
		price: tip.price,
		rows: gap.known
			? [
					['Income today / mo', usd(house.rent)],
					['Market income / mo', usd(gap.target)],
					['Gap / mo', usd(gap.target - house.rent)],
					['Added cash flow if you closed it / mo', signedUsd(gap.gain)]
				]
			: [],
		note: gap.known
			? 'Market income is a ballpark for the whole metro area. The gain is for closing the whole gap, which may take more than one of these changes, and it isn’t guaranteed.'
			: '',
		score: { cash: 8, wealth: 60, risk: 30 }
	}));
}

function faceliftMove({ house, area, costs }) {
	const gap = marketGap(house, area);
	if (!gap?.target || (!gap.behind && costs.cashFlow >= 0)) return null;
	const { gain, cost, target } = gap;
	if (gain < SMALLEST_GAIN || cost / gain > LONGEST_PAYBACK) return null;
	return {
		type: 'facelift',
		title: 'Give this rental a facelift',
		short: 'Give it a facelift',
		fact: `Brings in ${usd(house.rent)} a month, ${gap.level} ${usd(target)}`,
		why: `This home brings in ${usd(house.rent)} a month. ${gap.says} Fresh paint, new bedding, furniture and decor can help it stand out and earn more. Reaching ${usd(target)} would add about ${usd(gain)} a month and earn back the cost in about ${Math.ceil(cost / gain)} months.`,
		gain,
		cash: cost,
		rows: [
			['Income today / mo', usd(house.rent)],
			['Market income / mo', usd(target)],
			['Extra income / mo', signedUsd(target - house.rent)],
			['Facelift, one time', usd(cost)],
			['Added cash flow / mo', signedUsd(gain)]
		],
		note: `${usd(FACELIFT_PER_BEDROOM)} a bedroom is an example, not a quote, and a facelift doesn’t guarantee more bookings. Income is a ballpark for the whole metro area.`,
		changesRent: true,
		score: { cash: gain, wealth: 450, risk: 40 },
		apply: (copy) => {
			copy.rent += target - house.rent;
		}
	};
}

function furnishMove({ house, area, costs }) {
	const furnished = furnishedFor(house, area);
	if (!furnished) return null;
	const demand = { short: furnished.shortDemand, medium: furnished.mediumDemand };
	const best = waysToRent(house, furnished)
		.slice(1)
		.filter((way) => demand[way.id] !== 'Low')
		.sort((a, b) => b.cashFlow - a.cashFlow)[0];
	const now = costs.cashFlow;
	const gain = best ? best.cashFlow - now : 0;
	if (gain < SMALLEST_GAIN || furnished.setup / gain > LONGEST_PAYBACK) return null;
	const nightly = best.id === 'short';
	const already = isFurnished(house);
	const why = nightly ? furnished.whyShort : furnished.whyMedium;
	const result =
		best.cashFlow < 0
			? `could cut the monthly loss from ${usd(-now)} to about ${usd(-best.cashFlow)}.`
			: now < 0
				? `could make about ${usd(best.cashFlow)} a month instead of losing ${usd(-now)} today.`
				: `could make about ${usd(best.cashFlow)} a month instead of ${usd(now)} today.`;
	return {
		type: 'furnish',
		title: nightly
			? 'Turn it into a short-term rental'
			: already
				? 'Switch to medium-term stays'
				: 'Turn it into a furnished medium-term rental',
		time: already ? 'Starts after your current bookings' : undefined,
		short: nightly ? 'Short-term rental' : 'Medium-term rental',
		fact: nightly
			? `About ${usd(furnished.nightly)} a night, you get ${usd(house.rent)} a month now`
			: `Asks about ${range(furnished.medium)} furnished, you get ${usd(house.rent)}`,
		why: [
			nightly
				? `A ${furnished.beds}-bedroom home in the ${furnished.place} area brings in about ${range(furnished.short)} a month by the night. At the low end, renting by the night ${result}`
				: `Furnished ${furnished.beds}-bedroom homes in the ${furnished.place} area ask about ${range(furnished.medium)} a month. At the low end, renting it furnished for 1 to 6 months at a time ${result}`,
			why,
			already
				? 'It’s already furnished, so we didn’t count setup costs.'
				: `Furniture and setup would take about ${Math.ceil(furnished.setup / gain)} months to earn back.`,
			house.leaseEnds && !already
				? `The lease ends ${house.leaseEnds}, so that’s the time to switch.`
				: ''
		]
			.filter(Boolean)
			.join(' '),
		gain,
		cash: furnished.setup,
		extra: 'ways',
		way: best.id,
		rows: [
			...(nightly
				? [['Typical nightly rate', usd(furnished.nightly)]]
				: [
						['Furnished rent, low end', usd(furnished.medium[0])],
						['Months filled', '90%']
					]),
			['Income / mo', usd(best.rent)],
			[`Management, ${best.fee}%`, usd((-best.rent * best.fee) / 100)],
			...(best.utilities ? [['Added utilities and supplies', usd(-best.utilities)]] : []),
			...(already ? [] : [['Furniture and setup, one time', usd(furnished.setup)]]),
			['Added cash flow / mo', signedUsd(gain)]
		],
		note: 'Income is a ballpark for the whole metro area. Setup, utilities and management costs are examples. Cleaning, booking fees and lodging taxes aren’t counted yet.',
		changesRent: true,
		order: 2,
		score: { cash: gain, wealth: 400, risk: -20 },
		apply: (copy) => {
			copy.rent = best.rent;
			copy.costs.management = best.fee;
			copy.costs.utilities += best.utilities;
			copy.costs.vacancy = 0;
		}
	};
}

function spaceMove({ house, area }) {
	const room = roomToAdd(house, area);
	if (!room?.pays) return null;
	const feet = (n) => `${n.toLocaleString('en-US')} sq ft`;
	const [low, middle, high] = room.values;
	return {
		type: 'space',
		title: `Add about ${room.added} square feet`,
		short: `Add about ${room.added} square feet`,
		fact: `You have ${feet(room.sqft)}, typical is ${feet(room.typical)}`,
		why: `This house is ${room.sqft.toLocaleString('en-US')} square feet, and the typical home for sale in ${room.town} is ${room.typical.toLocaleString('en-US')}. Converting a garage or other space you already have could add about ${usd(middle)} in value for ${usd(room.cost)}, plus ${usd(room.gain)} a month in cash flow. Homes like yours are worth about ${usd(room.perFoot)} a square foot here.`,
		gain: room.gain,
		cash: room.cost,
		rows: [
			['Your size', feet(room.sqft)],
			[`Typical in ${room.town}`, feet(room.typical)],
			['Value per square foot', usd(room.perFoot)],
			['Value added, low to high', range([low, high])],
			[`Cost at ${usd(BUILD_COST)} a square foot`, usd(room.cost)],
			['Added rent / mo', usd(room.rent)],
			['Equity created after cost', usd(middle - room.cost)]
		],
		note: `New space is usually worth 50% to 75% of what the rest of the house is worth per square foot. ${usd(BUILD_COST)} is an example cost for converting space. Building on from scratch usually costs more and may not pay off here. Check permits and parking rules first.`,
		addsSpace: true,
		order: 1,
		score: { cash: room.gain * 0.6, wealth: 700, risk: 30 },
		apply: (copy) => {
			copy.value += middle;
			copy.rent += room.rent;
		}
	};
}

function areaMove({ house, area, costs, equity, use }) {
	if (use === 'commercial' || !isFalling(area)) return null;
	const drop = house.value * 0.1;
	return {
		type: 'area',
		title: `Watch home values in the ${area.metro.name} area`,
		short: 'Area home values',
		why: `Prices here are falling and homes are slow to sell. Last year, about half of the markets like this lost value again the next year, compared with about 1 in 11 where prices weren’t falling. Most drops were small. ${
			costs.cashFlow >= 0
				? 'This house makes money each month, which makes a dip easier to wait out.'
				: 'This house also loses money each month, so waiting costs you.'
		}`,
		headline: usd(-drop),
		caption: 'if values fell 10%',
		extra: 'signs',
		rows: [
			['Value today', usd(house.value)],
			['Equity today', usd(equity)],
			['Equity if values fell 5%', usd(equity - house.value * 0.05)],
			['Equity if values fell 10%', usd(equity - drop)]
		],
		note: 'This covers the whole metro area, not your street, and it isn’t a forecast. We checked it against one year of past prices.',
		score: { cash: 15, wealth: 300, risk: 960 }
	};
}

function taxMove({ house, use }) {
	if (use === 'commercial') return null;
	const typical = typicalTax(house.value, house.city);
	if (!typical || house.costs.tax <= typical * 1.25) return null;
	const gain = Math.round((house.costs.tax - typical) / 12);
	return {
		type: 'tax',
		title: 'Appeal the property taxes',
		short: 'Appeal the property taxes',
		fact: `You pay ${usd(house.costs.tax)} a year, state average is ${usd(typical)}`,
		why: `You pay ${usd(house.costs.tax)} a year. At the state’s average rate, a house worth ${usd(house.value)} would run about ${usd(typical)}.`,
		gain,
		cash: 0,
		rows: [
			['You pay / yr', usd(house.costs.tax)],
			['At the state average', usd(typical)],
			['Possible savings / mo', usd(gain)]
		],
		note: 'Tax rates vary a lot by county, so check yours first. Appeals have a yearly deadline.',
		score: { cash: gain * 0.6, wealth: gain * 0.6, risk: 10 },
		apply: (copy) => {
			copy.costs.tax = typical;
		}
	};
}

function usualFee(house, use) {
	if (use === 'commercial' || use === 'other') return null;
	if (use === 'str')
		return {
			above: 25,
			ask: SHORT_TERM.fee,
			usual: `about ${SHORT_TERM.fee}%`,
			kind: 'Short-term'
		};
	if (use === 'mtr')
		return {
			above: 18,
			ask: MEDIUM_TERM.fee,
			usual: `about ${MEDIUM_TERM.fee}%`,
			kind: 'Medium-term'
		};
	const guessing = !use && (house.costs.management >= 15 || house.rent >= 8000);
	return guessing ? null : { above: 10, ask: 10, usual: '8% to 10%', kind: 'Long-term' };
}

function managerMove({ house, use }) {
	const fee = house.costs.management;
	const plan = usualFee(house, use);
	if (!plan || fee <= plan.above) return null;
	const gain = Math.round((house.rent * (fee - plan.ask)) / 100);
	const furnished = isFurnished(house);
	return {
		type: 'manager',
		title: 'Ask for a lower management fee',
		short: 'Lower the management fee',
		fact: `You pay ${fee}%, ${furnished ? 'we plan on' : 'typical is'} ${plan.usual}`,
		why: `You pay ${fee}% of ${furnished ? 'income' : 'rent'}. ${furnished ? `We plan on ${plan.usual} for a ${plan.kind.toLowerCase()} rental.` : `Long-term rentals often run ${plan.usual}.`}${house.managerEnds ? ` The agreement renews ${house.managerEnds}.` : ''}`,
		gain,
		cash: 0,
		rows: [
			['Fee today', `${fee}%`],
			['Fee to ask for', `${plan.ask}%`],
			['Savings / mo', usd(gain)]
		],
		note: furnished
			? `${plan.ask}% is an example. Some managers include more, like cleaning or pricing, so compare what each one does.`
			: 'Short-term rentals usually cost more to manage, so a higher fee may be fair.',
		score: { cash: gain, wealth: gain, risk: 5 },
		apply: (copy) => {
			copy.costs.management = plan.ask;
		}
	};
}

function insuranceMove({ house, use }) {
	if (use === 'commercial') return null;
	const guests =
		use === 'str' ? ' A short-term rental needs a policy that covers paying guests.' : '';
	const typical = typicalInsurance(house.value, house.city);
	const paid = house.costs.insurance;
	if (!typical) return null;
	const fact = `You pay ${usd(paid)} a year, state estimate is ${usd(typical)}`;
	if (paid < typical * 0.35)
		return {
			type: 'insurance',
			title: 'Check that you have enough insurance',
			short: 'Check your insurance coverage',
			fact,
			why: `You pay ${usd(paid)} a year. Our state estimate for a rental at this value is around ${usd(typical)}. You may have a great rate, or you may not have enough coverage.${house.insuranceEnds ? ` It renews ${house.insuranceEnds}.` : ''}`,
			rows: [
				['You pay / yr', usd(paid)],
				['Typical for this state and value', usd(typical)]
			],
			note:
				'The estimate scales the state average to your home’s value and adds 25% for a rental policy, so treat it as rough. Your agent can confirm what’s covered.' +
				guests,
			score: { cash: 20, wealth: 80, risk: 1000 - (paid / typical) * 500 }
		};
	if (paid <= typical * 1.4) return null;
	const gain = Math.round((paid - typical) / 12);
	return {
		type: 'insurance',
		title: 'Get new insurance quotes',
		short: 'New insurance quotes',
		fact,
		why: `You pay ${usd(paid)} a year, and similar homes in the state run about ${usd(typical)}.`,
		gain,
		cash: 0,
		rows: [
			['You pay / yr', usd(paid)],
			['Typical', usd(typical)],
			['Possible savings / mo', usd(gain)]
		],
		note: `The typical figure is a rough state average.${guests}`,
		score: { cash: gain * 0.7, wealth: gain, risk: gain / 2 },
		apply: (copy) => {
			copy.costs.insurance = typical;
		}
	};
}

function vacancyMove(houses) {
	const without = houses.filter((house) => !house.costs.vacancy && assetOf(house) !== 'str');
	if (!without.length) return null;
	const share = (house) => Math.round((house.rent * EMPTY_MONTHS_PERCENT) / 100);
	const loss = without.reduce((sum, house) => sum + share(house), 0);
	const one = without.length === 1;
	return {
		type: 'vacancy',
		title: `Plan for empty months at ${one ? without[0].address : `${without.length} properties`}`,
		short: 'Plan for empty months',
		why: `${listOf(without.map((house) => house.address))} ${one ? 'has' : 'have'} nothing set aside for vacancy, so ${one ? 'its' : 'their'} cash flow looks better than it may turn out. Setting aside 5% of rent would take ${usd(loss)} a month.`,
		gain: -loss,
		cash: 0,
		headline: signedUsd(-loss),
		caption: 'a month set aside',
		rows: [
			...without.map((house) => [`${house.address}, 5% of rent`, usd(share(house))]),
			['Set aside / mo', usd(loss)]
		],
		note: 'This isn’t a new bill. It’s money you hold for the months a house sits empty.',
		score: { cash: 30, wealth: 40, risk: 900 },
		houseIds: without.map((house) => house.id),
		apply: (copy) => {
			copy.costs.vacancy = EMPTY_MONTHS_PERCENT;
		}
	};
}

function snowballMove(houses) {
	const debts = debtsOf(houses).sort((a, b) => a.balance - b.balance);
	if (debts.length < 2) return null;
	const [first, second] = debts;
	return {
		type: 'snowball',
		title: 'Pay off your loans with the snowball method',
		short: 'Snowball method',
		why: `Pay off your smallest balance first, then put that payment toward the next smallest. You’d start with the ${usd(first.balance)} ${first.loan.kind === 'HELOC' ? 'HELOC' : 'loan'} on ${first.house.address}. Once it’s gone, its ${usd(first.payment)} payment goes to ${second.house.address}${second.house === first.house ? '’s other loan' : ''}.`,
		extra: 'snowball',
		rows: [],
		note: '',
		score: { cash: 200, wealth: 980, risk: 950 }
	};
}

function reserveMove(houses) {
	const monthly = houses.map((house) => [house, costsOf(house).total]);
	const total = monthly.reduce((sum, [, cost]) => sum + cost, 0) * RESERVE_MONTHS;
	if (!total) return null;
	return {
		type: 'reserve',
		title: `Keep about ${usd(total)} in reserve`,
		short: 'Protection',
		why: `That’s three months of costs for the ${countOf(houses.length, 'house', 'houses')} we reviewed. It covers a vacancy or a big repair without a scramble.`,
		headline: usd(total),
		caption: 'suggested reserve',
		rows: [
			...monthly.map(([house, cost]) => [`${house.address} / mo`, usd(cost)]),
			['Three months of costs', usd(total)]
		],
		note: 'Three months is a starting point. Older houses or uneven income may call for more.',
		score: { cash: 10, wealth: 30, risk: 920 }
	};
}

function nextMove(moves, houses) {
	const biggest = moves
		.filter((move) => move.type === 'cashout')
		.sort((a, b) => a.cash - b.cash)[0];
	if (!biggest) return null;
	const { address } = houses.find((house) => house.id === biggest.houseId);
	const cash = -biggest.cash;
	const most = Math.floor(cash / 0.28 / 1000) * 1000;
	return {
		type: 'next',
		title: 'Buy your next property with the equity you have',
		short: 'Buy the next one',
		why: `A cash-out refinance on ${address} could give you about ${usd(cash)}. With 25% down and 3% for closing costs, that’s enough for a property up to about ${usd(most)}.`,
		headline: usd(most),
		caption: 'most you could spend',
		rows: [
			[`Cash from ${address}`, usd(cash)],
			['Down payment, 25%', usd(most * 0.25)],
			['Closing costs, 3%', usd(most * 0.03)],
			['Loan on the next one', usd(most * 0.75)],
			['Highest price', usd(most)]
		],
		note: 'This spends all of the cash and leaves nothing for reserves or repairs. A lender has to approve both loans.',
		score: { cash: 90, wealth: 940, risk: -60 }
	};
}

export function afterMove(house, move) {
	const copy = copyHouse(house);
	move.apply(copy);
	if (copy.sold) return { cashFlow: 0, equity: 0, cash: move.cash, sold: true };
	if (copy.swapped) return { ...copy.swapped, cash: move.cash };
	return { cashFlow: costsOf(copy).cashFlow, equity: copy.value - debtOf(copy), cash: move.cash };
}

export function investmentChange(house, move) {
	const put = cashIn(house);
	if (!spentOn(house) || !put || !move.apply) return null;
	const after = afterMove(house, move);
	if (after.sold || move.type === 'swap') return null;
	const nextPut = put + (move.cash || 0);
	return {
		was: (costsOf(house).cashFlow * 12) / put,
		now: nextPut > 0 ? (after.cashFlow * 12) / nextPut : null,
		cashFlow: after.cashFlow
	};
}

function investmentLine(house, move) {
	const change = investmentChange(house, move);
	if (!change) return '';
	if (change.now === null)
		return `You’d get back all the cash you put into this house${change.cashFlow > 0 ? ', so that income would come with none of your own money left in it.' : '.'}`;
	const extra =
		move.cash > 0
			? `, counting the ${usd(move.cash)} you’d add`
			: move.cash < 0
				? ', because you’d have less of your own money in it'
				: '';
	const [was, now] = [percent(change.was), percent(change.now)];
	if (was === now) return `Your return on initial investment would stay about ${now}${extra}.`;
	const higher = change.now > change.was;
	return `This would ${higher ? 'increase' : 'lower'} your return on initial investment from ${was} to ${now}${move.cash < 0 && !higher ? '' : extra}.`;
}

const PER_HOUSE = [
	rentMove,
	sellMove,
	loanMoves,
	swapMove,
	moveOutMove,
	helocMove,
	cashOutMove,
	stayMoves,
	faceliftMove,
	furnishMove,
	spaceMove,
	areaMove,
	taxMove,
	managerMove,
	insuranceMove
];

export function findMoves(allHouses, areas, rate) {
	const houses = allHouses.filter(isKnown);
	const moves = houses.flatMap((house) => {
		const costs = costsOf(house);
		const debt = debtOf(house);
		const equity = house.value - debt;
		const facts = {
			house,
			use: assetOf(house),
			area: areas[house.id] ?? null,
			rate,
			costs,
			debt,
			equity,
			onEquity: equity > 0 ? (costs.cashFlow * 12) / equity : null
		};
		return PER_HOUSE.flatMap((find) => find(facts))
			.filter(Boolean)
			.map((move) => ({
				...move,
				id: [move.type, house.id, move.key].filter((part) => part !== undefined).join(':'),
				houseId: house.id,
				why: [move.why, investmentLine(house, move), move.after].filter(Boolean).join(' ')
			}));
	});
	for (const house of houses.filter((home) => assetOf(home) === 'househack'))
		moves.push({
			...nextHackMove(house, moves, houses),
			id: `nexthack:${house.id}`,
			houseId: house.id
		});
	const whole = [
		vacancyMove(houses),
		snowballMove(houses),
		reserveMove(houses),
		nextMove(moves, houses)
	]
		.filter(Boolean)
		.map((move) => ({ ...move, id: move.type }));
	return [...moves, ...whole].sort(easiestFirst);
}

export function fewOptions(allHouses, moves) {
	const known = allHouses.filter(isKnown);
	const options = moves.filter((move) => isOption(move) && move.type !== 'nexthack');
	return known.length > 0 && options.length <= known.length * FEW_OPTIONS;
}

export function clashes(move, other) {
	if (move.id === other.id || !move.houseId || move.houseId !== other.houseId || !other.apply)
		return false;
	return (
		(move.changesLoan && other.changesLoan) ||
		!!move.endsIt ||
		!!other.endsIt ||
		(move.changesRent && other.changesRent) ||
		(move.type === 'furnish' && other.addsSpace) ||
		(other.type === 'furnish' && move.addsSpace)
	);
}

export function planTotals(houses, moves, chosen) {
	const picked = moves
		.filter((move) => chosen.includes(move.id))
		.sort((a, b) => (a.order || 0) - (b.order || 0));
	const copies = new Map(houses.filter(isKnown).map((house) => [house.id, copyHouse(house)]));
	let cash = 0;
	for (const move of picked) {
		cash += move.cash || 0;
		for (const id of move.houseIds ?? [move.houseId])
			if (move.apply && copies.has(id)) move.apply(copies.get(id));
	}
	const left = [...copies.values()].filter((copy) => !copy.sold);
	const cashFlow = left.reduce(
		(sum, copy) => sum + (copy.swapped?.cashFlow ?? costsOf(copy).cashFlow),
		0
	);
	const equity = left.reduce(
		(sum, copy) => sum + (copy.swapped?.equity ?? copy.value - debtOf(copy)),
		0
	);
	return {
		cashFlow,
		equity,
		cash,
		count: picked.length,
		onEquity: equity > 0 ? (cashFlow * 12) / equity : null
	};
}

export const cashText = (move) =>
	move.price
		? move.price
		: !move.apply || !move.cash
			? 'No cash needed'
			: move.cash > 0
				? `Needs ${usd(move.cash)}`
				: `${usd(-move.cash)} cash to you`;

export function checkedAndFine(house, moves, area, rate) {
	const has = (type) => moves.some((move) => move.type === type);
	const { cashFlow } = costsOf(house);
	const debt = debtOf(house);
	const equity = house.value - debt;
	const onEquity = equity > 0 ? (cashFlow * 12) / equity : null;
	const fixed = house.loans
		.filter((loan) => loan.balance && !canChange(loan) && loan.rate !== null)
		.map((loan) => loan.rate);
	const highest = Math.max(...fixed);
	const town = townOf(house.city);
	const room = roomToAdd(house, area);
	const sqft = house.size?.sqft;
	const use = assetOf(house);
	const market = furnishedFor(house, area);
	const list = [];
	if (use === 'commercial')
		list.push(
			[
				'Loan options',
				'Commercial loans are priced one by one, so a loan officer has to quote it.'
			],
			['Taxes and insurance', 'Our averages cover homes, not commercial buildings.']
		);
	if (!has('refinance') && use !== 'commercial')
		list.push([
			'Refinance',
			fixed.length
				? `Your ${rateText(highest)} rate is ${highest < rate.percent ? 'below' : 'close to'} ${rate.live ? 'today’s' : 'the'} ${rateText(rate.percent)}${rate.live ? '' : ' we checked it against'}.`
				: 'There’s no fixed-rate loan to replace.'
		]);
	if (!has('cashout') && use !== 'commercial')
		list.push([
			'Cash-out refinance',
			debt >= house.value * 0.6
				? `You owe ${Math.round((debt / house.value) * 100)}% of the value. We look for under 60%.`
				: 'The new loan would leave this house losing money, or free up too little cash.'
		]);
	if (!has('heloc') && use !== 'commercial')
		list.push([
			'Open a HELOC',
			house.loans.some(isHeloc)
				? 'You already have one on this house.'
				: cashFlow < 0
					? 'This house loses money each month, so it can’t cover another payment.'
					: debt >= house.value * 0.6
						? `You owe ${Math.round((debt / house.value) * 100)}% of the value. We look for under 60%.`
						: `The limit would be under ${usd(SMALLEST_HELOC)}.`
		]);
	if (!has('rent') && area?.rent)
		list.push([
			'Raise the rent',
			`You’re already close to nearby rents of about ${usd(area.rent)}.`
		]);
	if (use === 'househack') {
		list.push([
			'Sell and 1031',
			'The part you live in generally doesn’t qualify for a 1031 exchange.'
		]);
		if (cashFlow < 0)
			list.push([
				'Sell it',
				`You live here, so we count the ${usd(-cashFlow)} a month as your housing cost, not a loss.`
			]);
	}
	if (!has('swap') && use !== 'househack' && equity > 0)
		list.push([
			'Sell and 1031',
			onEquity >= LOW_RETURN
				? `It earns ${percent(onEquity)} on your equity. We look for under ${LOW_RETURN * 100}%.`
				: 'Selling costs would use up the equity you have here.'
		]);
	if (!has('sell') && cashFlow >= 0) list.push(['Sell it', 'It isn’t losing money.']);
	const gap = marketGap(house, area);
	if (gap?.known && !has('review'))
		list.push([
			'Income',
			`It brings in ${usd(house.rent)} a month, in line with or above similar rentals here.`
		]);
	if (!has('furnish') && market)
		list.push(
			isFurnished(house)
				? [
						use === 'str' ? 'Medium-term stays' : 'Short-term stays',
						'Switching doesn’t add enough, or demand for it here is low.'
					]
				: [
						'Furnished rental',
						'Switching doesn’t add enough to earn back the setup cost within three years.'
					]
		);
	if (!has('space') && area?.homes && sqft)
		list.push([
			'Add square feet',
			room
				? `It’s small for ${town}, but ${room.added} more square feet would cost about ${usd(room.cost)} and add only ${usd(room.values[1])}.`
				: `At ${sqft.toLocaleString('en-US')} square feet, it’s ${sqft > area.homes.sqft * 1.1 ? 'bigger than' : 'close to'} the typical ${area.homes.sqft.toLocaleString('en-US')} in ${town}.`
		]);
	if (!has('tax') && use !== 'commercial' && typicalTax(house.value, house.city))
		list.push(['Property taxes', 'They don’t look high for the state.']);
	if (house.costs.management > 0 && !has('manager') && use !== 'commercial')
		list.push([
			'Management fee',
			house.costs.management > 10
				? `${house.costs.management}% is normal for a furnished rental.`
				: `${house.costs.management}% is in the usual range.`
		]);
	if (area?.metro && !has('area') && use !== 'commercial')
		list.push([
			'Area home values',
			`The ${area.metro.name} area doesn’t show the warning signs we look for.`
		]);
	return list;
}
