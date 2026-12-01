import { formatValue } from '#lib/components/Calculator/calculators.js';
import { termYears } from '#lib/components/Calculator/cashFlow.js';
import { devUnlocked } from './devAccess.js';

// Make it work: the visitor names the return they want, as cash flow or as equity, and we work
// out what has to change in the offer to get there. Each answer changes one thing (price, rate
// with a buydown, rent, down payment), plus one mix of a lower offer and a seller credit.

const money = (v) => formatValue(v, 'money');

export const ELITE_PREVIEW_PARAM = 'elite';

export function isEliteMember(status) {
	if (status === 'elite' || devUnlocked()) return true;
	try {
		return new URLSearchParams(location.search).get(ELITE_PREVIEW_PARAM) === '1';
	} catch {
		return false;
	}
}

export const GOALS = {
	cash: { label: 'Cash flow', suggest: 8 },
	equity: { label: 'Equity', suggest: 12 }
};
export const SUGGESTED_GROWTH = 4;

const CLOSING = 0.03; // closing costs to buy, 3% of the price
const SELLER_CREDIT_CAP = 0.02; // the most lenders usually let a seller credit on a rental
const RATE_PER_POINT = 0.25; // one point (1% of the loan) buys about 0.25% off the rate
const MOST_POINTS = 4;
const LOWEST_PRICE = 0.3;
const LOWEST_DOWN = 15; // the least most investor loans allow

// Where each calculator keeps its monthly rent, and whether its result is a year's cash flow.
const SOLVABLE = {
	'cash-flow': { rent: 'rent' },
	'mid-term': { rent: 'mtrRent' },
	'short-term': { rent: 'adr', rentLabel: 'nightly rate', rentStep: 1 },
	'section-8-cash-flow': {},
	'small-multifamily': { rent: 'rent' },
	commercial: { rent: 'rent', yearly: true, term: 'amort' }
};

export const canMakeItWork = (c) => !!c && c.id in SOLVABLE;

const has = (calculator, key) => !!key && calculator.steps.some((s) => s.key === key);

function numberFor(calculator, values, key) {
	const v = values[key];
	if (v !== '' && v != null) return Number(v) || 0;
	const s = calculator.steps.find((x) => x.key === key);
	return Number(String(s?.placeholder ?? '').replace(/[^0-9.]/g, '')) || 0;
}

export function monthlyCashFlow(calculator, values) {
	try {
		const r = calculator.run(values);
		if (!r || !Number.isFinite(r.value)) return NaN;
		return SOLVABLE[calculator.id]?.yearly ? r.value / 12 : r.value;
	} catch {
		return NaN;
	}
}

// Principal paid off in the first year of the loan.
function paydownYearOne(loan, rate, years) {
	const i = rate / 1200;
	const n = years * 12;
	if (!loan || !n) return 0;
	if (!i) return Math.min(loan, (loan / n) * 12);
	const pmt = (loan * i) / (1 - (1 + i) ** -n);
	const grown = (1 + i) ** 12;
	return loan - (loan * grown - (pmt * (grown - 1)) / i);
}

/**
 * The deal's returns. `points` are paid at closing (they add to cash in); `credit` is the
 * seller's closing cost credit (it comes off cash in). `value` stays what the house is worth
 * when you offer less, so a lower price adds equity on day one.
 */
export function returns(calculator, values, { value, growth, points = 0, credit = 0 } = {}) {
	const cfg = SOLVABLE[calculator.id] ?? {};
	const price = numberFor(calculator, values, 'price');
	const down = numberFor(calculator, values, 'down');
	const rate = numberFor(calculator, values, 'rate');
	const years = cfg.term ? numberFor(calculator, values, cfg.term) || 25 : termYears(values);
	const loan = price * (1 - down / 100);
	const pointsCost = loan * points * 0.01;
	const cashIn = Math.max(1, price * (down / 100) + price * CLOSING + pointsCost - credit);
	const flow = monthlyCashFlow(calculator, values);
	const worth = value ?? price;
	const equityGain =
		worth * ((growth ?? SUGGESTED_GROWTH) / 100) + paydownYearOne(loan, rate, years);
	return {
		price,
		down,
		rate,
		loan,
		cashIn,
		pointsCost,
		flow,
		cash: ((flow * 12) / cashIn) * 100,
		equity: (equityGain / cashIn) * 100,
		equityGain
	};
}

// The value of x between lo and hi where test flips, assuming it only flips once.
function edge(test, lo, hi, wantHigh) {
	if (!test(wantHigh ? lo : hi)) return null;
	if (test(wantHigh ? hi : lo)) return wantHigh ? hi : lo;
	for (let i = 0; i < 60; i++) {
		const mid = (lo + hi) / 2;
		if (test(mid) === wantHigh) lo = mid;
		else hi = mid;
	}
	return wantHigh ? lo : hi;
}

/**
 * What it takes to hit `target`% a year. kind 'cash' is cash flow ÷ cash in (cash on cash);
 * kind 'equity' is first-year appreciation plus loan paydown ÷ cash in.
 */
export function makeItWork(calculator, values, { kind = 'cash', target, growth } = {}) {
	const cfg = SOLVABLE[calculator.id] ?? {};
	// Blank boxes run on the calculator's suggestions, the same numbers its receipt used.
	const base = Object.fromEntries(calculator.steps.map((s) => [s.key, values[s.key] ?? '']));
	Object.assign(base, values);
	for (const key of ['price', 'down', 'rate'])
		if (has(calculator, key)) base[key] = String(numberFor(calculator, base, key));
	const g = growth ?? SUGGESTED_GROWTH;
	const now = returns(calculator, base, { growth: g });
	const worth = now.price;
	const score = (v, extra = {}) =>
		returns(calculator, v, { value: worth, growth: g, ...extra })[kind];
	const meets = (v, extra) => score(v, extra) >= target;
	const at = (key, x) => ({ ...base, [key]: String(x) });

	const result = {
		kind,
		target,
		growth: g,
		now: now[kind],
		cashIn: now.cashIn,
		levers: [],
		tips: []
	};
	if (now[kind] >= target) {
		result.done = true;
		result.tips.push(
			`This deal already earns ${now[kind].toFixed(1)}% ${kind === 'cash' ? 'cash on cash' : 'in equity'} on the ${money(now.cashIn)} you’d put in.`
		);
		return result;
	}

	// 1. A lower offer.
	if (has(calculator, 'price') && now.price > 0) {
		const p = edge((x) => meets(at('price', x)), now.price * LOWEST_PRICE, now.price, true);
		if (p != null) {
			const offer = Math.floor(p / 1000) * 1000;
			const off = now.price - offer;
			result.levers.push({
				key: 'price',
				label: 'Offer price',
				from: money(now.price),
				to: money(offer),
				value: offer
			});
			result.tips.push(
				`Offer ${money(offer)} or less, ${money(off)} (${Math.round((off / now.price) * 100)}%) under the price you entered.` +
					(kind === 'equity'
						? ` Buying under value also gives you ${money(off)} of equity on day one.`
						: '')
			);
		}
	}

	// 2. Buy the rate down. Each point is 1% of the loan paid at closing, so it adds to cash in.
	if (has(calculator, 'rate') && now.rate > 1) {
		let found = null;
		for (let eighths = 1; eighths <= MOST_POINTS * RATE_PER_POINT * 8; eighths++) {
			const rate = Math.round((now.rate - eighths / 8) * 1000) / 1000;
			const points = eighths / 8 / RATE_PER_POINT;
			if (meets(at('rate', rate), { points })) {
				found = { rate, points, cost: now.loan * points * 0.01 };
				break;
			}
		}
		if (found) {
			result.levers.push({
				key: 'rate',
				label: 'Interest rate, bought down',
				from: `${now.rate}%`,
				to: `${found.rate}%`,
				value: found.rate,
				note: `${found.points.toFixed(2).replace(/\.?0+$/, '')} points, about ${money(found.cost)} more at closing`
			});
			const credit = Math.floor((now.price * SELLER_CREDIT_CAP) / 1000) * 1000;
			result.tips.push(
				`Buy your rate down to ${found.rate}% with about ${found.points.toFixed(2).replace(/\.?0+$/, '')} points. That’s roughly ${money(found.cost)} more in origination and discount points at closing, already counted in your cash in.` +
					(found.cost <= credit
						? ` Ask the seller for a ${money(Math.ceil(found.cost / 1000) * 1000)} closing cost credit to pay for it.`
						: ` A seller credit could cover up to ${money(credit)} of it, the most lenders usually allow on a rental.`)
			);
		} else if (kind === 'cash') {
			result.tips.push(
				`A buydown alone can’t get there: even ${MOST_POINTS} points (about ${money(now.loan * MOST_POINTS * 0.01)}) only takes 1% off the rate.`
			);
		}
	}

	// 3. More rent or other income. Only cash flow changes with rent.
	if (kind === 'cash' && has(calculator, cfg.rent)) {
		const rentNow = numberFor(calculator, base, cfg.rent);
		const r = edge((x) => meets(at(cfg.rent, x)), rentNow, Math.max(rentNow, 1) * 4, false);
		const unit = cfg.rentStep ?? 10;
		if (r != null && r > rentNow) {
			const to = Math.ceil(r / unit) * unit;
			const label = cfg.rentLabel ?? 'rent';
			result.levers.push({
				key: cfg.rent,
				label: label[0].toUpperCase() + label.slice(1),
				from: money(rentNow),
				to: money(to),
				value: to
			});
			result.tips.push(
				cfg.rentLabel
					? `Get the ${label} to ${money(to)}. Check it against similar rentals nearby.`
					: `Bring in ${money(to - rentNow)} more a month: higher rent, a bedroom or ADU, or other income like laundry, storage, parking or pet fees. Check rents against similar ${cfg.yearly ? 'buildings' : 'rentals'} first.`
			);
		}
	}

	// 4. Down payment. Less down raises the equity return but lowers cash flow.
	if (kind === 'equity' && has(calculator, 'down') && now.down > LOWEST_DOWN) {
		const d = edge((x) => meets(at('down', x)), LOWEST_DOWN, now.down, true);
		if (d != null) {
			const to = Math.floor(d);
			const flow = monthlyCashFlow(calculator, at('down', to));
			result.levers.push({
				key: 'down',
				label: 'Down payment',
				from: `${now.down}%`,
				to: `${to}%`,
				value: to
			});
			result.tips.push(
				`Put ${to}% down instead of ${now.down}%. Less of your cash does the same work, but cash flow ${Number.isFinite(flow) ? `becomes ${money(flow)} a month` : 'drops'}.`
			);
		}
	}

	// 5. The mix: a seller credit pays for the points, and the offer comes down only as far as
	// it still has to.
	if (kind === 'cash' && has(calculator, 'price') && has(calculator, 'rate') && now.rate > 1) {
		let offer = now.price;
		let mix = null;
		for (let i = 0; i < 3; i++) {
			const credit = Math.floor((offer * SELLER_CREDIT_CAP) / 1000) * 1000;
			const loan = offer * (1 - now.down / 100);
			const points = Math.min(MOST_POINTS, loan ? (credit / loan) * 100 : 0);
			const rate = Math.ceil((now.rate - points * RATE_PER_POINT) * 8) / 8;
			const p = edge(
				(x) => meets({ ...base, rate: String(rate), price: String(x) }, { points, credit }),
				now.price * LOWEST_PRICE,
				now.price,
				true
			);
			if (p == null) break;
			offer = Math.floor(p / 1000) * 1000;
			mix = { credit, rate, price: offer };
		}
		const alone = result.levers.find((l) => l.key === 'price');
		if (mix && mix.credit > 0 && mix.rate < now.rate && (!alone || mix.price > alone.value))
			result.tips.push(
				mix.price >= now.price
					? `Or pay the price you entered and ask for a ${money(mix.credit)} seller credit to buy your rate down to about ${mix.rate}%.`
					: `Or mix them: offer ${money(mix.price)} and ask for a ${money(mix.credit)} seller credit to buy your rate down to about ${mix.rate}%.`
			);
	}

	if (!result.levers.length)
		result.tips.push(
			'No single change gets this deal there. Try a lower price and a better rate together, or pass on it.'
		);
	return result;
}
