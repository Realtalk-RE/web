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
import { townOf } from '#lib/doors/places.js';
import {
	EMPTY_MONTHS_PERCENT,
	LOAN_COSTS,
	LOAN_MONTHS,
	LONGEST_PAYBACK,
	NEXT_RETURN,
	BUILD_COST,
	REFI_SHARE,
	RESERVE_MONTHS,
	SELLING_COSTS,
	SMALLEST_GAIN
} from './assumptions.js';
import {
	copyHouse,
	furnishedFor,
	isFalling,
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
	refinance: { rank: 13, time: 'About 30 to 45 days' },
	cashout: { rank: 14, time: 'About 30 to 45 days' },
	furnish: { rank: 15, time: 'Starts when the lease ends' },
	space: { rank: 16, time: 'A few months of work' },
	payoff: { rank: 17, time: 'One payment, if you have the cash' },
	area: { rank: 18, time: '' },
	next: { rank: 20, time: '' },
	sell: { rank: 21, time: 'A few months' },
	swap: { rank: 22, time: 'Up to 6 months' }
};
const LAST_QUICK_WIN = 10;
const LAST_WORTH_A_LOOK = 20;

export function tierOf(move) {
	const { rank } = EFFORT[move.type];
	return rank < LAST_QUICK_WIN ? 0 : rank < LAST_WORTH_A_LOOK ? 1 : 2;
}
export const timeFor = (move) => EFFORT[move.type].time;
const easiestFirst = (a, b) =>
	EFFORT[a.type].rank - EFFORT[b.type].rank || (b.gain || 0) - (a.gain || 0);

export const bestOf = (moves, goal) =>
	[...moves].sort((a, b) => b.score[goal] - a.score[goal])[0] ?? null;
export const isOption = (move) => !!move.houseId && (!!move.apply || move.type === 'insurance');

const rateText = (rate) => `${rate.toFixed(2)}%`;
const range = ([low, high]) => `${usd(low)} to ${usd(high)}`;
export const rangeText = range;
const canChange = (loan) => /heloc|adjust/i.test(`${loan.kind} ${loan.type}`);
const listOf = (names) =>
	names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

function rentMove({ house, area, costs }) {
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

function sellMove({ house, costs, debt }) {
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
	const name = loan.kind === 'HELOC' ? 'HELOC' : 'loan';
	return {
		type: 'payoff',
		key: index,
		title: `Pay off the ${rateText(loan.rate)} ${name}`,
		short: `Pay off the ${rateText(loan.rate)} ${name}`,
		fact: `${usd(loan.balance)} balance at ${rateText(loan.rate)}`,
		why: `${house.loans.length > 1 ? 'It’s the most expensive money in this house, and the' : 'The'} rate can change. Every $10,000 you pay down saves about ${usd(loan.rate * 100)} a year in interest. Paying it all off frees up ${usd(payment)} a month.`,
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

function refinanceMove({ rate }, loan, index, payment) {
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
		note: `${rate.note} A new 30-year loan can cost more interest overall, even with a lower payment.`,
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
	const { house, rate } = facts;
	return house.loans.map((loan, index) => {
		const payment = Math.round(loanPart(loan, house.costs) || 0);
		if (!loan.rate || !loan.balance || !payment) return null;
		if (canChange(loan) && loan.rate >= 7.5) return payoffMove(facts, loan, index, payment);
		if (loan.rate >= rate.percent + 0.75 && !/seller/i.test(loan.type))
			return refinanceMove(facts, loan, index, payment);
		return null;
	});
}

function swapMove({ house, costs, debt, equity, onEquity }) {
	if (equity < 100000 || onEquity === null || onEquity < 0 || onEquity >= 0.03) return null;
	const moved = Math.round(house.value * (1 - SELLING_COSTS) - debt);
	const cashFlow = Math.round((moved * NEXT_RETURN) / 12);
	const gain = cashFlow - costs.cashFlow;
	if (moved <= 50000 || gain <= 0) return null;
	return {
		type: 'swap',
		title: 'Sell and 1031 into something better',
		short: 'Sell and 1031',
		fact: `${usd(equity)} of equity earns ${percent(onEquity)} a year`,
		why: `You have ${usd(equity)} of equity here, and it earns ${percent(onEquity)} a year. If the next property earned ${percent(NEXT_RETURN)} on that money, you’d make about ${usd(cashFlow)} a month instead of ${usd(costs.cashFlow)}. A 1031 exchange can put off the tax on the sale. You get 45 days to pick the next property and 180 days to close.`,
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

function cashOutMove({ house, area, costs, debt, rate }) {
	if (debt >= house.value * 0.6) return null;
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
			: 'Turn it into a furnished medium-term rental',
		short: nightly ? 'Short-term rental' : 'Medium-term rental',
		fact: nightly
			? `About ${usd(furnished.nightly)} a night, you get ${usd(house.rent)} a month now`
			: `Asks about ${range(furnished.medium)} furnished, you get ${usd(house.rent)}`,
		why: [
			nightly
				? `A ${furnished.beds}-bedroom home in the ${furnished.place} area brings in about ${range(furnished.short)} a month by the night. At the low end, renting by the night ${result}`
				: `Furnished ${furnished.beds}-bedroom homes in the ${furnished.place} area ask about ${range(furnished.medium)} a month. At the low end, renting it furnished for 1 to 6 months at a time ${result}`,
			why,
			`Furniture and setup would take about ${Math.ceil(furnished.setup / gain)} months to earn back.`,
			house.leaseEnds ? `The lease ends ${house.leaseEnds}, so that’s the time to switch.` : ''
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
			['Utilities and supplies', usd(-best.utilities)],
			['Furniture and setup, one time', usd(furnished.setup)],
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

function areaMove({ house, area, costs, equity }) {
	if (!isFalling(area)) return null;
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

function taxMove({ house }) {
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

function managerMove({ house }) {
	const fee = house.costs.management;
	if (fee <= 10 || fee >= 15 || house.rent >= 8000) return null;
	const gain = Math.round((house.rent * (fee - 10)) / 100);
	return {
		type: 'manager',
		title: 'Ask for a lower management fee',
		short: 'Lower the management fee',
		fact: `You pay ${fee}%, typical is 8% to 10%`,
		why: `You pay ${fee}% of rent. Long-term rentals often run 8% to 10%.${house.managerEnds ? ` The agreement renews ${house.managerEnds}.` : ''}`,
		gain,
		cash: 0,
		rows: [
			['Fee today', `${fee}%`],
			['Fee to ask for', '10%'],
			['Savings / mo', usd(gain)]
		],
		note: 'Short-term rentals usually cost more to manage, so a higher fee may be fair.',
		score: { cash: gain, wealth: gain, risk: 5 },
		apply: (copy) => {
			copy.costs.management = 10;
		}
	};
}

function insuranceMove({ house }) {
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
			note: 'The estimate scales the state average to your home’s value and adds 25% for a rental policy, so treat it as rough. Your agent can confirm what’s covered.',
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
		note: 'The typical figure is a rough state average.',
		score: { cash: gain * 0.7, wealth: gain, risk: gain / 2 },
		apply: (copy) => {
			copy.costs.insurance = typical;
		}
	};
}

function vacancyMove(houses) {
	const without = houses.filter((house) => !house.costs.vacancy);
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
	cashOutMove,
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
	!move.apply || !move.cash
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
	const list = [];
	if (!has('refinance'))
		list.push([
			'Refinance',
			fixed.length
				? `Your ${rateText(highest)} rate is ${highest < rate.percent ? 'below' : 'close to'} ${rate.live ? 'today’s' : 'the'} ${rateText(rate.percent)}${rate.live ? '' : ' we checked it against'}.`
				: 'There’s no fixed-rate loan to replace.'
		]);
	if (!has('cashout'))
		list.push([
			'Cash-out refinance',
			debt >= house.value * 0.6
				? `You owe ${Math.round((debt / house.value) * 100)}% of the value. We look for under 60%.`
				: 'The new loan would leave this house losing money, or free up too little cash.'
		]);
	if (!has('rent') && area?.rent)
		list.push([
			'Raise the rent',
			`You’re already close to nearby rents of about ${usd(area.rent)}.`
		]);
	if (!has('swap') && equity > 0 && cashFlow >= 0)
		list.push([
			'Sell and 1031',
			onEquity >= 0.03
				? `It earns ${percent(onEquity)} on your equity. We look for under 3%.`
				: 'There isn’t enough equity here to make a swap worth it.'
		]);
	if (!has('sell') && cashFlow >= 0) list.push(['Sell it', 'It isn’t losing money.']);
	if (!has('furnish') && furnishedFor(house, area))
		list.push([
			'Furnished rental',
			'Switching doesn’t add enough to earn back the setup cost within three years.'
		]);
	if (!has('space') && area?.homes && sqft)
		list.push([
			'Add square feet',
			room
				? `It’s small for ${town}, but ${room.added} more square feet would cost about ${usd(room.cost)} and add only ${usd(room.values[1])}.`
				: `At ${sqft.toLocaleString('en-US')} square feet, it’s ${sqft > area.homes.sqft * 1.1 ? 'bigger than' : 'close to'} the typical ${area.homes.sqft.toLocaleString('en-US')} in ${town}.`
		]);
	if (!has('tax') && typicalTax(house.value, house.city))
		list.push(['Property taxes', 'They don’t look high for the state.']);
	if (house.costs.management > 0 && !has('manager'))
		list.push([
			'Management fee',
			house.costs.management > 10
				? `${house.costs.management}% is normal for a furnished rental.`
				: `${house.costs.management}% is in the usual range.`
		]);
	if (area?.metro && !has('area'))
		list.push([
			'Area home values',
			`The ${area.metro.name} area doesn’t show the warning signs we look for.`
		]);
	return list;
}
