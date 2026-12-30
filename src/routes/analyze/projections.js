import { findCalculator } from '#lib/calculators/index.js';
import {
	hoaDues,
	monthlyPayment,
	setAsideShare,
	termYears
} from '#lib/components/Calculator/cashFlow.js';
import { loanBalance } from '#lib/calculators/dealScore.js';
import { closingOn, pmiFor } from '#lib/calculators/loan.js';
import { BRRRR } from '#lib/calculators/brrrr.js';
import { FLIP } from '#lib/calculators/flip.js';
import { OWNER_LIVES_THERE, PMI_ENDS_AT, withCostsFilled } from '#lib/calculators/costs.js';

export const horizons = [5, 10, 20, 30];

const HISTORY_URL = '/data/market-history.json';
const LOW_PERCENTILE = 0.1;
const HIGH_PERCENTILE = 0.9;
const TYPICAL_PERCENTILE = 0.5;

const strategyOrder = ['cash-flow', 'brrrr', 'house-hack', 'flip'];

const requiredKeys = {
	'cash-flow': ['price', 'rent'],
	brrrr: ['price', 'rehab', 'arv'],
	'house-hack': ['price', 'rent'],
	flip: ['price', 'rehab', 'arv']
};

const loanDefaults = {
	'cash-flow': { down: 25, rate: 6.75 },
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
const num = (value, fallback = 0) =>
	blank(value) || Number.isNaN(Number(value)) ? fallback : Number(value);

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
	return findCalculator(id).steps.find((s) => s.key === key)?.label ?? key;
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

function rentalInputs(id, values) {
	const filled = withCostsFilled(values, !OWNER_LIVES_THERE.includes(id));
	const price = num(filled.price);
	const fallback = loanDefaults[id];
	const downShare = num(filled.down, fallback.down) / 100;
	const loan = price * (1 - downShare);
	return {
		startValue: price,
		loan,
		rate: num(filled.rate, fallback.rate),
		term: termYears(filled),
		outOfPocket: price * downShare + closingOn(loan, filled),
		rent: num(filled.rent),
		tax: num(filled.tax),
		ins: num(filled.ins),
		pmi: pmiFor(findCalculator(id), filled),
		hoa: hoaDues(filled),
		reserveShare: setAsideShare(filled)
	};
}

function brrrrInputs(values) {
	const f = findCalculator('brrrr').figures(values);
	return {
		startValue: f.arv,
		loan: f.loan,
		rate: f.refiRate,
		term: BRRRR.term,
		outOfPocket: -f.back,
		rent: f.rent,
		tax: f.tax,
		ins: f.ins,
		pmi: 0,
		hoa: f.hoa,
		reserveShare: setAsideShare(values)
	};
}

function rentalPath(inputs, history, start, years) {
	const { startValue, loan, rate, term, outOfPocket, rent, tax, ins, pmi, hoa, reserveShare } =
		inputs;
	const payment = loan > 0 ? monthlyPayment(loan, rate, term) : 0;
	const points = [startValue - loan - outOfPocket];
	let value = startValue;
	let monthlyRent = rent;
	let monthlyBills = tax + ins + hoa;
	let balance = loan;
	let cumulative = 0;
	for (let year = 1; year <= years; year++) {
		const paidMonths = Math.min(12, Math.max(0, term * 12 - (year - 1) * 12));
		const pmiDue = balance > startValue * PMI_ENDS_AT ? pmi * 12 : 0;
		if (rent > 0)
			cumulative +=
				monthlyRent * (1 - reserveShare) * 12 - monthlyBills * 12 - payment * paidMonths - pmiDue;
		const growth = year - 1;
		value *= 1 + growthAt(history.appreciation, start, growth) / 100;
		monthlyRent *= 1 + growthAt(history.rentGrowth, start, growth) / 100;
		monthlyBills *= 1 + growthAt(history.inflation, start, growth) / 100;
		balance = loan > 0 ? loanBalance(loan, rate, payment, Math.min(year, term) * 12) : 0;
		points.push(value - balance - outOfPocket + cumulative);
	}
	return points;
}

function flipPath(values, years) {
	const { profit, months } = findCalculator('flip').figures(values);
	const soldInYear = Math.max(1, Math.ceil((months || FLIP.months) / 12));
	return Array.from({ length: years + 1 }, (_, year) => (year >= soldInYear ? profit : 0));
}

function pathsFor(id, values, history, years) {
	if (id === 'flip') return [flipPath(values, years)];
	const inputs = id === 'brrrr' ? brrrrInputs(values) : rentalInputs(id, values);
	return windowStarts(history, years).map((start) => rentalPath(inputs, history, start, years));
}

function spread(paths, years) {
	const at = (share) =>
		Array.from({ length: years + 1 }, (_, year) =>
			percentile(
				paths.map((path) => path[year]).sort((a, b) => a - b),
				share
			)
		);
	return {
		points: at(TYPICAL_PERCENTILE),
		low: at(LOW_PERCENTILE),
		high: at(HIGH_PERCENTILE)
	};
}

export function compareStrategies({ values, history, years = 10 }) {
	const safe = normalizeValues(values);
	return strategyOrder.map((id) => {
		const calculator = findCalculator(id);
		const needs = missingInputs(id, safe);
		const series = { id, name: calculator.name, needs };
		if (needs.length) return { ...series, works: null, points: [], low: [], high: [] };
		return {
			...series,
			works: Boolean(calculator.run(safe).up),
			...spread(pathsFor(id, safe, history, years), years)
		};
	});
}
