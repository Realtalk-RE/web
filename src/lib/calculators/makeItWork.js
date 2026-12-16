import { formatValue } from '#lib/components/Calculator/calculators.js';
import { termYears } from '#lib/components/Calculator/cashFlow.js';
import { devUnlocked } from './devAccess.js';
import { BETA } from '#lib/beta.js';
import { closingOn } from './loan.js';

// Make it work: the visitor names the return they want, as cash flow or as equity, and we work
// out what has to change in the offer to get there. Each answer changes one thing (price, rate
// with a buydown, rent, down payment), plus one mix of a lower offer and a seller credit.

const money = (v) => formatValue(v, 'money');

export const ELITE_PREVIEW_PARAM = 'elite';

export function isEliteMember(status) {
	if (BETA) return true;
	if (status === 'elite' || devUnlocked()) return true;
	try {
		return new URLSearchParams(location.search).get(ELITE_PREVIEW_PARAM) === '1';
	} catch {
		return false;
	}
}

// Everyone gets a few tries before it's an Elite feature. Counted in this browser for now; Jason
// should count them on the account so a new browser doesn't reset them.
export const FREE_TRIES = 3;
const TRIES_STORE = 'rt_make_it_work_tries';

export function triesUsed() {
	try {
		return Math.max(0, Number(localStorage.getItem(TRIES_STORE)) || 0);
	} catch {
		return 0;
	}
}

export function useTry() {
	const used = triesUsed() + 1;
	try {
		localStorage.setItem(TRIES_STORE, String(used));
	} catch {
		return used;
	}
	return used;
}

export const GOALS = {
	cash: { label: 'Cash flow', suggest: 8 },
	equity: { label: 'Equity', suggest: 12 }
};
export const SUGGESTED_GROWTH = 4;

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

export const canMakeItWork = (c) => !!c && (c.id in SOLVABLE || c.id === 'flip');
const isFlip = (c) => c?.id === 'flip';

const pct = (v) => `${Number.isFinite(v) ? v.toFixed(1) : '0'}%`;

// What a flip aims for: dollars of profit, or profit ÷ everything it cost (the receipt's
// "Return on cost").
export const FLIP_GOALS = {
	profit: { label: 'Profit', suggest: 30000, unit: '$' },
	roc: { label: 'Return on cost', suggest: 15, unit: '%' }
};

/** The goal tabs for this calculator: [{ id, label, suggest, unit }]. */
export const goalsFor = (calculator) =>
	Object.entries(isFlip(calculator) ? FLIP_GOALS : GOALS).map(([id, g]) => ({
		id,
		unit: '%',
		...g
	}));

/** Where the deal stands now, by every goal this calculator offers. */
export function standing(calculator, values, opts = {}) {
	return isFlip(calculator) ? flipReturns(calculator, values) : returns(calculator, values, opts);
}

/** The line on the closed card: what it makes now, and the nudge. */
export function headline(calculator, now) {
	if (isFlip(calculator))
		return Number.isFinite(now.profit) && now.profit < 0
			? `This flip loses ${money(-now.profit)}. Let’s see what has to change.`
			: Number.isFinite(now.profit)
				? `This flip makes ${money(now.profit)}, ${pct(now.roc)} on what it costs. Want more?`
				: 'Not the profit you want?';
	return Number.isFinite(now.cash)
		? `Counting closing costs, this deal earns ${pct(now.cash)} on your cash. Want more?`
		: 'Not the return you want?';
}

/** "Right now" under the goal tabs. */
export function explain(calculator, kind, now) {
	if (kind === 'profit')
		return `Profit is the sale price minus the purchase, rehab, closing to buy and sell and holding costs. Right now: ${money(now.profit)}.`;
	if (kind === 'roc')
		return `Return on cost is profit ÷ everything the flip costs (${money(now.spent)} here). Right now: ${pct(now.roc)}.`;
	if (kind === 'cash')
		return `Cash flow return is a year of cash flow ÷ the cash you put in (down payment, closing costs and any points). Right now: ${pct(now.cash)} on ${money(now.cashIn)}.`;
	return `Equity return is a year of appreciation plus the loan you pay down ÷ the cash you put in. Right now: ${pct(now.equity)}, about ${money(now.equityGain)} on ${money(now.cashIn)}.`;
}

/** "To earn 8% cash on cash", "To make $30,000 profit". */
export function want(kind, target) {
	if (kind === 'profit') return `To make ${money(target)} profit`;
	if (kind === 'roc') return `To earn ${target}% on cost`;
	return `To earn ${target}% ${kind === 'cash' ? 'cash on cash' : 'a year in equity'}`;
}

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
	const cashIn = Math.max(1, price * (down / 100) + closingOn(loan, values) + pointsCost - credit);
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
	if (isFlip(calculator)) return makeFlipWork(calculator, values, { kind, target });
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
		// Still worth knowing: how far the price can go before it stops working.
		// Cash flow only: on equity, paying over what it's worth costs you equity on day one.
		if (kind === 'cash' && has(calculator, 'price') && now.price > 0) {
			const p = edge((x) => meets(at('price', x)), now.price, now.price * 2, true);
			const most = p == null ? null : Math.floor(p / 1000) * 1000;
			if (most != null && most > now.price) {
				result.levers.push({
					key: 'price',
					label: 'The most you could offer',
					from: money(now.price),
					to: money(most),
					value: most
				});
				result.tips.push(
					`You could pay up to ${money(most)} and still earn ${target}%. Open lower and keep the difference as room to negotiate.`
				);
			}
		}
		result.tips.push(`Want more? Raise the return you want and we’ll show what it takes.`);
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

	// No single change gets there: put the changes together so there's always something to try.
	if (!result.levers.length) result.levers.push(...together(calculator, base, cfg, now, result));
	return result;
}

/** A lower offer with a full buydown (and, for cash flow, more rent) as one change. */
function together(calculator, base, cfg, now, result) {
	const { kind, target, growth } = result;
	const worth = now.price;
	const canRate = has(calculator, 'rate') && now.rate > 1;
	const rate = canRate
		? Math.max(0, Math.round((now.rate - MOST_POINTS * RATE_PER_POINT) * 8) / 8)
		: now.rate;
	const points = canRate ? MOST_POINTS : 0;
	const lessDown = kind === 'equity' && has(calculator, 'down') && now.down > LOWEST_DOWN;
	const set = { ...(canRate ? { rate } : {}), ...(lessDown ? { down: LOWEST_DOWN } : {}) };
	const score = (v) => returns(calculator, v, { value: worth, growth, points })[kind];
	const pointsCost = (price) =>
		price * (1 - Number(set.down ?? now.down) / 100) * MOST_POINTS * 0.01;
	const withRate = (v) => ({ ...base, ...set, ...v });

	if (has(calculator, 'price') && now.price > 0) {
		const p = edge(
			(x) => score(withRate({ price: String(x) })) >= target,
			now.price * LOWEST_PRICE,
			now.price,
			true
		);
		if (p != null) {
			const offer = Math.floor(p / 1000) * 1000;
			result.tips.push(
				`No one change gets there, but together they do: offer ${money(offer)}${canRate ? `, buy your rate down to ${rate}%` : ''}${lessDown ? `, put ${LOWEST_DOWN}% down` : ''}.`
			);
			return [
				{
					key: 'together',
					label: 'These changes together',
					from: money(now.price),
					to: money(offer),
					value: offer,
					set: { ...set, price: offer },
					note: [
						canRate &&
							`rate ${rate}%, ${MOST_POINTS} points, about ${money(pointsCost(offer))} at closing`,
						lessDown && `${LOWEST_DOWN}% down`
					]
						.filter(Boolean)
						.join(' · ')
				}
			];
		}
	}

	// Even that falls short: show the closest a realistic deal gets, and that as the goal.
	const offer = has(calculator, 'price') ? Math.floor((now.price * 0.85) / 1000) * 1000 : null;
	const v = withRate(offer ? { price: String(offer) } : {});
	const rentKey = kind === 'cash' && has(calculator, cfg.rent) ? cfg.rent : null;
	const rentTo = rentKey
		? Math.ceil((numberFor(calculator, base, rentKey) * 1.1) / (cfg.rentStep ?? 10)) *
			(cfg.rentStep ?? 10)
		: null;
	if (rentKey) v[rentKey] = String(rentTo);
	const best = score(v);
	const parts = [
		offer && `offer ${money(offer)} (15% under)`,
		canRate && `buy the rate down to ${rate}%`,
		lessDown && `put ${LOWEST_DOWN}% down`,
		rentKey && `get ${cfg.rentLabel ?? 'rent'} to ${money(rentTo)}`
	].filter(Boolean);
	result.tips.push(
		`${target}% is out of reach for this deal. If you ${parts.join(', ')}, it earns about ${Number.isFinite(best) ? best.toFixed(1) : '0'}%. Try that as your goal, or pass on this one.`
	);
	const changes = { ...set };
	if (offer) changes.price = offer;
	if (rentKey) changes[rentKey] = rentTo;
	return Object.keys(changes).length
		? [
				{
					key: 'together',
					label: 'The closest we can get',
					to: `${Number.isFinite(best) ? best.toFixed(1) : '0'}%`,
					value: best,
					set: changes,
					note: parts.join(', ')
				}
			]
		: [];
}

const FLIP_RULE = 0.7; // the 70% rule: pay no more than 70% of the sale price, minus rehab

const FLIP_BLANK_OK = ['months', 'loanClosing', 'sellClosing'];

export function flipReturns(calculator, values) {
	const f = calculator.figures(values);
	const spent = f.price + f.rehab + f.closing + f.holding;
	return { ...f, spent, roc: spent ? (f.profit / spent) * 100 : 0 };
}

const LEAN_SALE = 5;

function leanerSale(now) {
	const lean = Math.round((now.arv * LEAN_SALE) / 100);
	return now.sellClosing > lean ? lean : null;
}

const SALE_WAYS =
	'ask the buyer to pay title and escrow as part of the deal, negotiate the listing commission (or use a flat-fee or discount broker), or sell to an investor without agents';

function flipReview(now, rule, loanCosts) {
	const lines = [];
	if (rule > 0 && now.price > rule)
		lines.push(
			`Purchase price: ${money(now.price)} is ${money(now.price - rule)} over the 70% rule (${money(rule)}). This is usually the biggest fix.`
		);
	else if (rule > 0)
		lines.push(
			`Purchase price: ${money(now.price)} is under the 70% rule (${money(rule)}), so look elsewhere first.`
		);
	if (now.arv > 0) {
		const share = (now.rehab / now.arv) * 100;
		lines.push(
			share > 20
				? `Rehab: ${money(now.rehab)} is ${pct(share)} of the sale price, a deep rehab. Price the must-dos (roof, systems, kitchen, baths, paint, floors) and drop the rest.`
				: `Rehab: ${money(now.rehab)} is ${pct(share)} of the sale price, a normal cosmetic-to-medium job. Trimming it helps a little, but get bids before cutting.`
		);
	}
	if (loanCosts > 0)
		lines.push(
			`Loan costs and fees: ${money(loanCosts)} in points, interest and closing (${money(now.pointsCost)} points, ${money(now.interest)} interest over ${now.months} months). ${loanCosts > now.arv * 0.05 ? 'That’s heavy. Shop lenders, cut the points or hold for less time.' : 'That’s in the normal range for hard money.'}`
		);
	return lines;
}

function makeFlipWork(calculator, values, { kind = 'profit', target }) {
	const base = { ...values };
	for (const s of calculator.steps)
		if ((base[s.key] ?? '') === '' && !FLIP_BLANK_OK.includes(s.key))
			base[s.key] = String(numberFor(calculator, base, s.key));
	const now = flipReturns(calculator, base);
	const score = (v) => flipReturns(calculator, v)[kind];
	const meets = (v) => score(v) >= target;
	const at = (key, x) => ({ ...base, [key]: String(x) });
	const shown = (v) => (kind === 'profit' ? money(v) : pct(v));
	const result = { kind, target, now: now[kind], levers: [], tips: [] };
	const rule = Math.floor((now.arv * FLIP_RULE - now.rehab) / 1000) * 1000;
	const ruleTip =
		rule > 0
			? `The 70% rule says pay no more than ${money(rule)} (70% of the ${money(now.arv)} sale price, minus rehab). You’re ${now.price <= rule ? 'under it' : `${money(now.price - rule)} over it`}.`
			: '';

	if (now[kind] >= target) {
		result.done = true;
		result.tips.push(`This flip already makes ${shown(now[kind])}.`);
		const p = edge((x) => meets(at('price', x)), now.price, now.arv, true);
		const most = p == null ? null : Math.floor(p / 1000) * 1000;
		if (most != null && most > now.price) {
			result.levers.push({
				key: 'price',
				label: 'The most you could offer',
				from: money(now.price),
				to: money(most),
				value: most
			});
			result.tips.push(
				`You could pay up to ${money(most)} and still hit your goal. Open lower and keep the difference as room to negotiate, or as a cushion if the rehab runs over.`
			);
		}
		const lean = leanerSale(now);
		if (lean != null) {
			result.levers.push({
				key: 'sellClosing',
				label: 'Costs to sell',
				from: money(now.sellClosing),
				to: money(lean),
				value: lean,
				note: `${LEAN_SALE}% of the sale price`
			});
			result.tips.push(
				`Make more at the sale: cutting the costs to sell to ${money(lean)} (${LEAN_SALE}% of the sale price) adds ${money(now.sellClosing - lean)} to your profit. To get there, ${SALE_WAYS}.`
			);
		}
		if (ruleTip) result.tips.push(ruleTip);
		return result;
	}

	const loanCosts = now.pointsCost + now.interest + now.buyClosing;
	result.review = flipReview(now, rule, loanCosts);
	result.tips.push(...result.review);

	// 1. A lower offer.
	const p = edge((x) => meets(at('price', x)), 0, now.price, true);
	if (p != null && p > 0) {
		const offer = Math.floor(p / 1000) * 1000;
		result.levers.push({
			key: 'price',
			label: 'Offer price',
			from: money(now.price),
			to: money(offer),
			value: offer
		});
		result.tips.push(
			`Offer ${money(offer)} or less, ${money(now.price - offer)} under the price you entered.`
		);
	}

	// 2. A tighter rehab.
	if (now.rehab > 0) {
		const r = edge((x) => meets(at('rehab', x)), 0, now.rehab, true);
		if (r != null) {
			const budget = Math.floor(r / 1000) * 1000;
			result.levers.push({
				key: 'rehab',
				label: 'Rehab budget',
				from: money(now.rehab),
				to: money(budget),
				value: budget,
				note: budget < now.rehab * 0.6 ? 'A cut that deep usually means a smaller job' : ''
			});
			result.tips.push(
				`Bring the rehab to ${money(budget)}: get two more bids, keep the layout, and spend on kitchens, baths, paint and floors before anything else.`
			);
		}
	}

	// 2b. Cheaper money.
	if (now.loan > 0) {
		const pts = edge((x) => meets(at('points', x)), 0, now.points, true);
		if (pts != null && pts < now.points) {
			const points = Math.floor(pts * 4) / 4;
			result.levers.push({
				key: 'points',
				label: 'Loan points',
				from: `${now.points}`,
				to: `${points}`,
				value: points
			});
			result.tips.push(
				`Get the points down to ${points}: ask two or three hard money lenders to quote the same deal, and ask whether they waive points for repeat borrowers.`
			);
		} else {
			const cheaper = { ...base, points: '0' };
			const rate = edge((x) => meets({ ...cheaper, flipRate: String(x) }), 0, now.rate, true);
			if (rate != null && rate >= 6) {
				const r = Math.floor(rate * 4) / 4;
				result.levers.push({
					key: 'loan',
					label: 'Loan terms',
					from: `${now.rate}%, ${now.points} pts`,
					to: `${r}%, 0 pts`,
					value: r,
					set: { flipRate: r, points: 0 }
				});
				result.tips.push(
					`A ${r}% loan with no points gets there. That’s private money or a lender you’ve worked with, not a first-time hard money quote.`
				);
			}
		}
	}

	// 2c. A cheaper sale.
	if (now.sellClosing > 0) {
		const c = edge((x) => meets(at('sellClosing', x)), 0, now.sellClosing, true);
		const floor = Math.round(now.arv * 0.02);
		if (c != null && c >= floor && c < now.sellClosing) {
			const cost = Math.floor(c / 500) * 500;
			result.levers.push({
				key: 'sellClosing',
				label: 'Costs to sell',
				from: money(now.sellClosing),
				to: money(cost),
				value: cost,
				note: `${pct((cost / now.arv) * 100)} of the sale price`
			});
			result.tips.push(`Bring the costs to sell down to ${money(cost)}: ${SALE_WAYS}.`);
		} else {
			const lean = leanerSale(now);
			if (lean != null)
				result.tips.push(
					`Selling costs help but won’t fix this alone: at ${LEAN_SALE}% of the sale price you’d keep ${money(now.sellClosing - lean)} more. To get there, ${SALE_WAYS}.`
				);
		}
	}

	// 3. A higher sale price, only if the comps hold it up.
	const a = edge((x) => meets(at('arv', x)), now.arv, now.arv * 2, false);
	if (a != null && a > now.arv) {
		const sale = Math.ceil(a / 1000) * 1000;
		result.levers.push({
			key: 'arv',
			label: 'Sale price',
			from: money(now.arv),
			to: money(sale),
			value: sale,
			note: 'Only if finished homes nearby sold for that'
		});
		result.tips.push(
			`It would need to sell for ${money(sale)}. Check that against homes nearby that sold finished in the last six months; if they don’t back it up, don’t count on it.`
		);
	}

	// 4. A faster flip.
	if (now.months > 1) {
		const m = edge((x) => meets(at('months', x)), 1, now.months, true);
		const months = m == null ? null : Math.floor(m);
		if (months != null && months >= 1 && months < now.months) {
			result.levers.push({
				key: 'months',
				label: 'Months held',
				from: `${now.months}`,
				to: `${months}`,
				value: months
			});
			result.tips.push(
				`Finish and sell in ${months} month${months === 1 ? '' : 's'}: line up contractors and permits before you close.`
			);
		}
	}

	// Nothing alone: a lower offer with a 15% leaner rehab, or the closest it gets.
	if (!result.levers.length) {
		const leaner = Math.floor((now.rehab * 0.85) / 1000) * 1000;
		const q = edge(
			(x) => meets({ ...base, rehab: String(leaner), price: String(x) }),
			0,
			now.price,
			true
		);
		if (q != null && q > 0) {
			const offer = Math.floor(q / 1000) * 1000;
			result.levers.push({
				key: 'together',
				label: 'These changes together',
				from: money(now.price),
				to: money(offer),
				value: offer,
				set: { price: offer, rehab: leaner },
				note: `rehab ${money(leaner)}`
			});
			result.tips.push(
				`No one change gets there, but together they do: offer ${money(offer)} and keep the rehab to ${money(leaner)}.`
			);
		} else {
			const offer = Math.floor((now.price * 0.85) / 1000) * 1000;
			const best = score({ ...base, price: String(offer), rehab: String(leaner) });
			result.levers.push({
				key: 'together',
				label: 'The closest we can get',
				to: shown(best),
				value: best,
				set: { price: offer, rehab: leaner },
				note: `offer ${money(offer)}, rehab ${money(leaner)}`
			});
			result.tips.push(
				`That goal is out of reach for this flip. Offering ${money(offer)} with a ${money(leaner)} rehab makes about ${shown(best)}. Try that as your goal, or pass on this one.`
			);
		}
	}
	return result;
}
