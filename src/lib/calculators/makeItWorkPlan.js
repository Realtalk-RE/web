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
	const strNet =
		str.adr * NIGHTS_A_MONTH * (Math.min(100, str.occ) / 100) * (1 - STR_MANAGER / 100) - str.costs;

	function build({ offer = price, eighths = 0, credit = false, useStr = false, useAdu = false }) {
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
		if (useStr || useAdu) set.rent = Math.round(rent);
		if (cash) set.loanClosing = Math.max(0, Math.round(closingOn(loan, base) + cash));
		const next = { ...base };
		for (const [k, v] of Object.entries(set)) next[k] = String(v);
		return { set, points, cost: loan * points * 0.01, earns: returns(calculator, next).cash };
	}

	const creditOn = (offer) => Math.floor((offer * SELLER_CREDIT_CAP) / 1000) * 1000;
	const covered = (offer) => {
		let eighths = 0;
		while (
			eighths < MOST_EIGHTHS &&
			rate - (eighths + 1) / 8 >= 1 &&
			offer * financed * pointsFor(eighths + 1) * 0.01 <= creditOn(offer)
		)
			eighths++;
		return eighths;
	};
	const withCredit = (offer) =>
		off.credit ? {} : { credit: creditOn(offer) > 0, eighths: covered(offer) };

	const start = build({}).earns;
	const steps = [];
	const notes = [];
	const waiting = [];
	const income = {};
	let at = start;
	const met = () => at >= target;
	const solve = (offer) => build({ offer, ...withCredit(offer), ...income });

	if (creditOn(price) > 0) {
		if (off.credit) {
			steps.push({ id: 'credit', on: false, title: 'Ask for a seller credit' });
		} else {
			at = solve(price).earns;
			steps.push({ id: 'credit', on: true, gain: at - start });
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
		creditStep.note = final.points
			? `Spend it on ${trim(final.points)} points (${money(final.cost)}) to buy the rate down from ${trim(rate)}% to ${trim(final.set.rate)}%.${credit - final.cost >= 1 ? ` The other ${money(credit - Math.round(final.cost))} goes to closing costs.` : ''}`
			: 'It goes to your closing costs.';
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
