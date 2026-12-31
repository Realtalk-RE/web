import { formatValue } from '#lib/components/Calculator/calculators.js';
import { expenseDefaults, isBlank } from '#lib/components/Calculator/cashFlow.js';
import {
	LOWEST_PRICE,
	MOST_EIGHTHS,
	SELLER_CREDIT_CAP,
	edge,
	numberFor,
	pointsFor,
	returns
} from './makeItWork.js';
import { closingOn } from './loan.js';

const money = (v) => formatValue(v, 'money');
const num = (v) => Number(String(v ?? '').replace(/[^0-9.]/g, '')) || 0;
const trim = (v) => String(Math.round(v * 1000) / 1000);

export const LONG_SHOT = 0.15;
export const NIGHTS_A_MONTH = 30.4;
export const STR_MANAGER = 20;

export const PLAN_QUESTIONS = [
	{
		id: 'force',
		title: 'Can you force cash flow?',
		subtitle: 'Something more to rent out, like a room, parking or storage.',
		fields: [{ key: 'rent', label: 'Extra rent a month ($)', needed: true }]
	},
	{
		id: 'str',
		title: 'Are short-term rentals allowed there?',
		subtitle: 'Check the city’s rules and the HOA first.',
		help: 'Running costs are cleaning, utilities, supplies and booking fees. Leave a box empty and we use 65% of nights booked, $1,300 a month in running costs and $28,000 of furniture.',
		fields: [
			{ key: 'adr', label: 'Nightly rate ($)', needed: true },
			{ key: 'occ', label: 'Nights booked (%)', suggest: 65 },
			{ key: 'costs', label: 'Running costs a month ($)', suggest: 1300 },
			{ key: 'furnish', label: 'Furniture ($)', suggest: 28000 }
		]
	},
	{
		id: 'adu',
		title: 'Is there room for an ADU?',
		subtitle: 'A backyard unit, or a garage or basement you could convert.',
		fields: [
			{ key: 'build', label: 'Cost to build ($)', needed: true },
			{ key: 'rent', label: 'Rent a month ($)', needed: true }
		]
	}
];

export const hasPlan = (calculator, kind) => calculator?.id === 'cash-flow' && kind === 'cash';

function answersFor(id, typed = {}) {
	const { fields } = PLAN_QUESTIONS.find((q) => q.id === id);
	const out = Object.fromEntries(
		fields.map((f) => [f.key, isBlank(typed[f.key]) ? (f.suggest ?? 0) : num(typed[f.key])])
	);
	return { ...out, ready: fields.every((f) => !f.needed || out[f.key] > 0) };
}

const shareOf = (values, key) =>
	(isBlank(values[key]) ? expenseDefaults[key] : Number(values[key]) || 0) / 100;

export function makePlan(calculator, values, { target, yes = {}, typed = {}, off = {} } = {}) {
	const base = { ...values };
	for (const key of ['price', 'down', 'rate', 'rent'])
		base[key] = String(numberFor(calculator, base, key));
	const price = Number(base.price);
	const rate = Number(base.rate);
	const financed = 1 - Number(base.down) / 100;
	const str = answersFor('str', typed.str);
	const adu = answersFor('adu', typed.adu);
	const force = answersFor('force', typed.force);
	const strNet =
		str.adr * NIGHTS_A_MONTH * (Math.min(100, str.occ) / 100) * (1 - STR_MANAGER / 100) - str.costs;

	function build({
		offer = price,
		eighths = 0,
		credit = false,
		useStr = false,
		useAdu = false,
		useForce = false
	}) {
		const loan = offer * financed;
		const points = pointsFor(eighths);
		const set = {};
		let cash = 0;
		let rent = Number(base.rent);
		if (offer !== price) set.price = offer;
		if (eighths) {
			set.rate = Math.round((rate - eighths / 8) * 1000) / 1000;
			cash += loan * points * 0.01;
		}
		if (credit) cash -= creditOn(offer);
		if (useStr) {
			rent = strNet;
			set.vacancy = 0;
			set.management = 0;
			cash += str.furnish;
		}
		if (useAdu) {
			rent += useStr
				? adu.rent * (1 - shareOf(base, 'vacancy') - shareOf(base, 'management'))
				: adu.rent;
			cash += adu.build;
		}
		if (useForce) rent += force.rent;
		if (useStr || useAdu || useForce) set.rent = Math.round(rent);
		if (cash) set.loanClosing = Math.max(0, Math.round(closingOn(loan, base) + cash));
		const next = { ...base };
		for (const [k, v] of Object.entries(set)) next[k] = String(v);
		const { cash: earns, flow } = returns(calculator, next);
		return { set, points, cost: loan * points * 0.01, earns, flow };
	}

	const creditOn = (offer) => Math.floor((offer * SELLER_CREDIT_CAP) / 1000) * 1000;
	const withCredit = (offer) => (off.credit ? {} : { credit: creditOn(offer) > 0 });

	const start = build({}).earns;
	const steps = [];
	const notes = [];
	const waiting = [];
	const income = {};
	const buydown = {};
	let at = start;
	const met = () => at >= target;
	const solve = (offer) => build({ offer, ...withCredit(offer), ...buydown, ...income });

	if (creditOn(price) > 0) {
		if (off.credit) {
			steps.push({ id: 'credit', on: false, title: 'Ask for a seller credit' });
		} else {
			at = solve(price).earns;
			steps.push({ id: 'credit', on: true, gain: at - start });
		}
	}

	if (yes.force) {
		if (force.ready) {
			const before = at;
			income.useForce = true;
			at = solve(price).earns;
			steps.push({
				id: 'force',
				on: true,
				gain: at - before,
				title: 'Force cash flow',
				note: `${money(force.rent)} more rent a month. What it costs to set up isn’t counted.`
			});
		} else waiting.push('Add the extra rent and we’ll count it.');
	}

	const cuts = Array.from({ length: MOST_EIGHTHS }, (_, i) => i + 1).filter(
		(eighths) => rate - eighths / 8 >= 1
	);
	if (cuts.length && financed > 0) {
		const tried = cuts.map((eighths) => ({
			eighths,
			earns: build({ offer: price, ...withCredit(price), ...income, eighths }).earns
		}));
		const best =
			(met() ? null : tried.find((t) => t.earns >= target)) ??
			tried.reduce((top, t) => (t.earns > top.earns ? t : top));
		const helps = best.earns > at;
		if (off.buydown === false || (off.buydown == null && !met() && helps)) {
			buydown.eighths = best.eighths;
			steps.push({ id: 'buydown', on: true, gain: best.earns - at, title: 'Buy down the rate' });
			at = best.earns;
		} else {
			steps.push({ id: 'buydown', on: false, title: 'Buy down the rate' });
			if (off.buydown == null && !helps)
				notes.push('Buying down the rate would lower your return at these numbers, so it’s off.');
		}
	}

	for (const [id, flag, ready] of [
		['str', 'useStr', str.ready],
		['adu', 'useAdu', adu.ready]
	]) {
		if (!yes[id]) continue;
		const name = id === 'str' ? 'short-term rental' : 'ADU';
		if (!ready) {
			waiting.push(
				id === 'str'
					? 'Add the nightly rate and we’ll count the short-term rental.'
					: 'Add what the ADU costs to build and what it rents for, and we’ll count it.'
			);
			continue;
		}
		if (met()) {
			notes.push(`You don’t need the ${name} to reach your goal, so we left it out.`);
			continue;
		}
		const before = at;
		income[flag] = true;
		const after = solve(price).earns;
		if (after <= before) {
			delete income[flag];
			notes.push(`The ${name} would lower your return at these numbers, so we left it out.`);
			continue;
		}
		at = after;
		steps.push(
			id === 'str'
				? {
						id,
						on: true,
						gain: after - before,
						title: 'Rent it short-term',
						note: `About ${money(strNet)} a month after a ${STR_MANAGER}% manager and running costs, with ${money(str.furnish)} of furniture. Get a short-term rental insurance quote; it usually costs more.`
					}
				: {
						id,
						on: true,
						gain: after - before,
						title: 'Add an ADU',
						note: `${money(adu.rent)} more rent a month for ${money(adu.build)} to build, counted as cash you put in.`
					}
		);
	}

	let offer = price;
	if (!met()) {
		if (off.price) {
			steps.push({ id: 'price', on: false, title: 'Offer less' });
		} else {
			const before = at;
			const found = edge((x) => solve(x).earns >= target, price * LOWEST_PRICE, price, true);
			offer = Math.floor((found ?? price * (1 - LONG_SHOT)) / 1000) * 1000;
			while (found != null && offer > price * LOWEST_PRICE && solve(offer).earns < target)
				offer -= 1000;
			at = solve(offer).earns;
			const under = (price - offer) / price;
			steps.push({
				id: 'price',
				on: true,
				gain: at - before,
				longShot: under > LONG_SHOT,
				title: `Offer ${money(offer)}`,
				note:
					`${money(price - offer)} (${Math.round(under * 100)}%) under the price you entered.` +
					(under > LONG_SHOT ? ' That’s a long shot, so be ready to walk away.' : '')
			});
		}
	}

	const final = solve(offer);
	const creditStep = steps.find((s) => s.id === 'credit' && s.on);
	if (creditStep) {
		const credit = creditOn(offer);
		creditStep.title = `Ask for a ${money(credit)} seller credit`;
		const owed = closingOn(offer * financed, base) + final.cost;
		const kept = income.useStr || income.useAdu ? credit : Math.min(credit, Math.round(owed));
		creditStep.note = `It covers part of your closing costs, so you keep ${money(kept)} more of your own cash.`;
	}
	const buydownStep = steps.find((s) => s.id === 'buydown' && s.on);
	if (buydownStep) {
		const saves = final.flow - build({ offer, ...withCredit(offer), ...income }).flow;
		buydownStep.note = `From ${trim(rate)}% to ${trim(final.set.rate)}%. It costs ${trim(final.points)} points (${money(final.cost)}) at closing and saves about ${money(saves)} a month.`;
	}
	if (final.set.loanClosing != null && (income.useStr || income.useAdu))
		notes.push(
			`Try it puts the ${[income.useStr && 'furniture', income.useAdu && 'ADU build'].filter(Boolean).join(' and ')} in your Closing costs box, so your return counts that cash.`
		);
	if (income.useStr)
		notes.push(
			'Try it puts the short-term income in your Rent box after the manager and running costs, and sets Vacancy and Property management to 0 so they aren’t counted twice.'
		);
	return { target, start, earns: at, met: met(), steps, notes, waiting, set: final.set };
}
