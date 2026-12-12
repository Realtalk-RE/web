import { calculators, defaults } from '#lib/components/Calculator/calculators.js';
import { estimates, monthlyPayment, termYears } from '#lib/components/Calculator/cashFlow.js';
import { loanBalance } from '#lib/calculators/dealScore.js';

export const horizons = [5, 10, 20, 30];

const HISTORY_URL = '/data/market-history.json';
const RESERVES_SHARE = 0.15;
const LOW_PERCENTILE = 0.1;
const HIGH_PERCENTILE = 0.9;

const LENDER_MINIMUM = 1.25;

const strategyOrder = ['cash-flow', 'cap-rate', 'brrrr', 'dscr', 'house-hack', 'flip'];

const requiredKeys = {
	'cash-flow': ['price', 'rent'],
	'cap-rate': ['price', 'rent'],
	brrrr: ['price', 'rehab', 'arv'],
	dscr: ['price', 'rent'],
	'house-hack': ['price', 'rent'],
	flip: ['price', 'rehab', 'arv']
};

const loanDefaults = {
	'cash-flow': { down: 25, rate: 6.75 },
	dscr: { down: 25, rate: 7.5 },
	'house-hack': { down: 3.5, rate: 6.75 }
};

let historyPromise = null;

export function loadHistory(fetchFn = fetch) {
	if (!historyPromise) {
		historyPromise = fetchFn(HISTORY_URL)
			.then((response) => {
				if (!response.ok) throw new Error(`History request failed with ${response.status}`);
				return response.json();
			})
			.catch((error) => {
				historyPromise = null;
				throw error;
			});
	}
	return historyPromise;
}

const blank = (value) => value === '' || value == null;
const num = (value, fallback = 0) => (blank(value) ? fallback : Number(value) || fallback);

function percentile(sorted, share) {
	const position = (sorted.length - 1) * share;
	const lower = Math.floor(position);
	const upper = Math.ceil(position);
	return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

function normalizeValues(values) {
	const safe = { tax: '', ins: '', down: '', rate: '', rent: '', term: '' };
	for (const [key, value] of Object.entries(values ?? {})) safe[key] = value == null ? '' : value;
	return safe;
}

function labelFor(id, key) {
	const calculator = calculators.find((c) => c.id === id);
	return calculator.steps.find((s) => s.key === key)?.label ?? key;
}

function missingInputs(id, values) {
	return requiredKeys[id].filter((key) => !(num(values[key]) > 0)).map((key) => labelFor(id, key));
}

function windowStarts(history, years) {
	const count = Math.max(history.years.length - years + 1, 1);
	return Array.from({ length: count }, (_, index) => index);
}

function growthAt(series, start, offset) {
	return series[(start + offset) % series.length];
}

function rentalInputs(id, values, history, start) {
	const price = num(values.price);
	const fallback = loanDefaults[id];
	const downShare = fallback ? num(values.down, fallback.down) / 100 : 0;
	const rate = fallback ? num(values.rate, fallback.rate) : 0;
	const loan = price * (1 - downShare);
	const term = termYears(values);
	return {
		startValue: price,
		loan,
		rate,
		term,
		outOfPocket: price * downShare,
		rent: num(values.rent),
		tax: blank(values.tax) ? estimates.tax : num(values.tax),
		ins: blank(values.ins) ? estimates.ins : num(values.ins),
		amortizes: true,
		history,
		start
	};
}

function allCashInputs(values, history, start) {
	const price = num(values.price);
	return {
		startValue: price,
		loan: 0,
		rate: 0,
		term: 30,
		outOfPocket: price,
		rent: num(values.rent),
		tax: blank(values.tax) ? estimates.tax : num(values.tax),
		ins: blank(values.ins) ? estimates.ins : num(values.ins),
		amortizes: false,
		history,
		start
	};
}

function brrrrInputs(values, history, start) {
	const price = num(values.price);
	const rehab = num(values.rehab);
	const arv = num(values.arv);
	const ltv = blank(values.ltv) ? defaults.ltv : num(values.ltv);
	const cashIn = price + rehab + price * (defaults.buyCosts / 100);
	const loan = arv * (ltv / 100);
	const rent = num(values.rent);
	return {
		startValue: arv,
		loan,
		rate: history.mortgageRate[start % history.mortgageRate.length],
		term: termYears(values),
		outOfPocket: cashIn - loan,
		rent,
		tax: blank(values.tax) ? estimates.tax : num(values.tax),
		ins: blank(values.ins) ? estimates.ins : num(values.ins),
		amortizes: rent > 0,
		history,
		start
	};
}

function rentalPath(inputs, years) {
	const { startValue, loan, rate, term, outOfPocket, rent, tax, ins, amortizes, history, start } =
		inputs;
	const payment = loan > 0 ? monthlyPayment(loan, rate, term) : 0;
	const points = [startValue - loan - outOfPocket];
	let value = startValue;
	let monthlyRent = rent;
	let monthlyTax = tax;
	let monthlyIns = ins;
	let cumulative = 0;
	for (let year = 1; year <= years; year++) {
		const paidMonths = Math.min(12, Math.max(0, term * 12 - (year - 1) * 12));
		const operating = monthlyRent * (1 - RESERVES_SHARE) * 12 - (monthlyTax + monthlyIns) * 12;
		const hasIncome = rent > 0;
		cumulative += hasIncome ? operating - (amortizes ? payment * paidMonths : 0) : 0;
		const growth = year - 1;
		value *= 1 + growthAt(history.appreciation, start, growth) / 100;
		monthlyRent *= 1 + growthAt(history.rentGrowth, start, growth) / 100;
		const inflation = 1 + growthAt(history.inflation, start, growth) / 100;
		monthlyTax *= inflation;
		monthlyIns *= inflation;
		const balance = amortizes
			? loanBalance(loan, rate, payment, Math.min(year * 12, term * 12))
			: loan;
		points.push(value - balance - outOfPocket + cumulative);
	}
	return points;
}

function flipPath(values, years) {
	const price = num(values.price);
	const rehab = num(values.rehab);
	const arv = num(values.arv);
	const months = blank(values.months) ? defaults.months : num(values.months);
	const closing = price * (defaults.buyCosts / 100) + arv * (defaults.sellCosts / 100);
	const holding = price * (defaults.holdingRate / 100) * months;
	const profit = arv - price - rehab - closing - holding;
	const soldInYear = Math.max(1, Math.ceil(months / 12));
	return Array.from({ length: years + 1 }, (_, year) => (year >= soldInYear ? profit : 0));
}

function worksFor(id, values, calculator) {
	if (id !== 'dscr') return Boolean(calculator.run(values).up);
	const inputs = rentalInputs(id, values, null, 0);
	const payment = monthlyPayment(inputs.loan, inputs.rate, inputs.term) + inputs.tax + inputs.ins;
	return payment > 0 && inputs.rent / payment >= LENDER_MINIMUM;
}

function pathFor(id, values, history, start, years) {
	if (id === 'flip') return flipPath(values, years);
	if (id === 'cap-rate') return rentalPath(allCashInputs(values, history, start), years);
	if (id === 'brrrr') return rentalPath(brrrrInputs(values, history, start), years);
	return rentalPath(rentalInputs(id, values, history, start), years);
}

function band(paths, years) {
	const low = [];
	const high = [];
	for (let year = 0; year <= years; year++) {
		const sorted = paths.map((path) => path[year]).sort((a, b) => a - b);
		low.push(percentile(sorted, LOW_PERCENTILE));
		high.push(percentile(sorted, HIGH_PERCENTILE));
	}
	return { low, high };
}

function noteFor(id, values, years, startYear, windowCount) {
	const span = `${startYear} to ${startYear + years} real market path`;
	const base = `${span}; band is the middle 80% of ${windowCount} ${years}-year windows`;
	if (id === 'flip') return `One-time profit after fees, booked at sale. ${base}`;
	if (id === 'brrrr' && !(num(values.rent) > 0)) {
		return `Equity and cash back only. Add rent to include cash flow. ${base}`;
	}
	if (id === 'brrrr') return `Refinanced at the ${startYear} 30-year average. ${base}`;
	if (id === 'cap-rate') return `All cash, no loan. ${base}`;
	if (id === 'house-hack')
		return `Rent from the other units only; your own housing cost is not credited. ${base}`;
	return base;
}

export function compareStrategies({ values, history, years = 10, startYear } = {}) {
	const safe = normalizeValues(values);
	const lastStart = Math.max(history.years.length - years, 0);
	const requested = history.years.indexOf(startYear);
	const start = requested === -1 ? lastStart : Math.min(requested, lastStart);
	const actualStartYear = history.years[start];
	const starts = windowStarts(history, years);

	return strategyOrder.map((id) => {
		const calculator = calculators.find((c) => c.id === id);
		const needs = missingInputs(id, safe);
		const ready = needs.length === 0;
		if (!ready) {
			const zeros = Array.from({ length: years + 1 }, () => 0);
			return {
				id,
				name: calculator.name,
				works: null,
				needs,
				points: zeros,
				low: zeros,
				high: zeros,
				total: 0,
				note: `Add ${needs.join(' and ')} to see this strategy`
			};
		}
		const points = pathFor(id, safe, history, start, years);
		const { low, high } = band(
			starts.map((windowStart) => pathFor(id, safe, history, windowStart, years)),
			years
		);
		return {
			id,
			name: calculator.name,
			works: worksFor(id, safe, calculator),
			needs,
			points,
			low,
			high,
			total: points[points.length - 1],
			note: noteFor(id, safe, years, actualStartYear, starts.length)
		};
	});
}
