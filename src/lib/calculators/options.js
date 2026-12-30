import { formatValue } from '#lib/components/Calculator/calculators.js';
import { SUB_TO_CLOSING, subToClosing } from './loan.js';

const money = (v) => formatValue(v, 'money');
const num = (v) => (v === '' || v == null ? 0 : Number(v) || 0);
const filled = (v) => !(v === '' || v == null);

const SUB_TO_IDS = new Set([
	'cash-flow',
	'dscr',
	'house-hack',
	'mid-term',
	'short-term',
	'rental-strategy',
	'better-than-cash-flow',
	'small-multifamily',
	'section-8-cash-flow'
]);

const ADU_AFTER = {
	'cash-flow': 'rent',
	'cap-rate': 'rent',
	dscr: 'rent',
	'house-hack': 'rent',
	'better-than-cash-flow': 'rent',
	'small-multifamily': 'rent',
	'mid-term': 'mtrRent',
	'short-term': 'adr',
	'rental-strategy': 'ltrRent'
};

const ADU_ADDS_TO = {
	'cash-flow': ['rent'],
	'cap-rate': ['rent'],
	dscr: ['rent'],
	'house-hack': ['rent'],
	'better-than-cash-flow': ['rent', 'rentAfter'],
	'small-multifamily': ['rent'],
	'mid-term': ['mtrRent'],
	'rental-strategy': ['ltrRent']
};

const ADU_COST_ADDS_TO = { 'cap-rate': 'price' };

export const SUB_TO_KEYS = ['down', 'subDown', 'rate'];
export const ADU_KEYS = ['aduRent', 'aduCost'];

export const canSubTo = (c) =>
	SUB_TO_IDS.has(c.id) &&
	c.steps.some((s) => s.key === 'down') &&
	c.steps.some((s) => s.key === 'rate');

export const canAddAdu = (c) => c.id in ADU_AFTER;
export const aduAfterKey = (c) => ADU_AFTER[c.id];

const BEDROOM_AFTER = {
	'cash-flow': 'rent',
	'cap-rate': 'rent',
	dscr: 'rent',
	'house-hack': 'rent',
	'better-than-cash-flow': 'rent',
	'mid-term': 'mtrRent',
	'short-term': 'adr',
	'rental-strategy': 'ltrRent',
	'section-8-cash-flow': 'fmr'
};

const BEDROOM_ADDS_TO = {
	'cash-flow': ['rent'],
	'cap-rate': ['rent'],
	dscr: ['rent'],
	'house-hack': ['rent'],
	'better-than-cash-flow': ['rent', 'rentAfter'],
	'mid-term': ['mtrRent'],
	'rental-strategy': ['ltrRent']
};

const BEDROOM_IN_RENT = new Set(['section-8-cash-flow']);
export const bedroomRaisesBeds = (c) => BEDROOM_IN_RENT.has(c.id);

export const BEDROOM_KEYS = ['bedRent', 'bedCost'];
export const canAddBedroom = (c) => c.id in BEDROOM_AFTER;
export const bedroomAfterKey = (c) => BEDROOM_AFTER[c.id];

const subDownStep = {
	key: 'subDown',
	label: 'Down payment to the seller',
	hint: 'With subject-to, you take over the seller’s mortgage and pay them the amount you agreed on.',
	question: 'What down payment did you agree on with the seller?',
	prefix: '$',
	suffix: '',
	placeholder: '20,000'
};

const subRateStep = (s) => ({
	...s,
	label: 'Seller’s loan rate',
	hint: 'The rate on the seller’s current mortgage. You keep paying it at that rate.',
	question: 'What’s the interest rate on the seller’s current loan?'
});

const subToClosingStep = (s) => ({
	...s,
	hint: `Title, escrow and attorney fees. There’s no new loan, so there are no lender fees. We use ${SUB_TO_CLOSING}% of the price; type your own to replace it.`,
	question: 'What are the closing costs?',
	skipLabel: `Use ${SUB_TO_CLOSING}% of the price`,
	guess: subToClosing
});

const subToPmiStep = (s) => ({
	...s,
	hint: 'You take over the seller’s payment. If it includes mortgage insurance, type the monthly amount. Leave blank if it doesn’t.',
	skipLabel: 'There isn’t any',
	guess: undefined
});

const withSubToCosts = (values) => ({
	...values,
	pmi: filled(values.pmi) ? values.pmi : '0',
	loanClosing: filled(values.loanClosing) ? values.loanClosing : String(subToClosing(values))
});

const bedroomSteps = [
	{
		key: 'bedRent',
		label: 'Extra rent from the bedroom',
		hint: 'How much more a home with one more bedroom rents for nearby. For Section 8, it’s the gap between HUD’s rent for this size and one size up.',
		question: 'How much more rent will one more bedroom bring each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '250'
	},
	{
		key: 'bedCost',
		label: 'Cost to add the bedroom',
		hint: 'Walls, a closet, a window big enough to climb out of, electrical and permits. Turning a den or basement into a bedroom costs far less than building on.',
		question: 'What will it cost to add the bedroom?',
		prefix: '$',
		suffix: '',
		placeholder: '25,000'
	}
];

const aduSteps = [
	{
		key: 'aduRent',
		label: 'ADU rent',
		hint: 'What a similar accessory unit (a backyard cottage, garage or basement apartment) rents for nearby.',
		question: 'What will the ADU rent for each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '1,400'
	},
	{
		key: 'aduCost',
		label: 'Cost to build the ADU',
		hint: 'Design, permits, utility hookups and construction. Check your city allows one first.',
		question: 'What will it cost to build the ADU?',
		prefix: '$',
		suffix: '',
		placeholder: '150,000'
	}
];

export function subToDownPercent(values) {
	const price = num(values.price);
	if (!price || !filled(values.subDown)) return '';
	return String(Math.round((num(values.subDown) / price) * 10000) / 100);
}

const RESERVES = 0.15;

const ADDONS = [
	{
		id: 'adu',
		after: ADU_AFTER,
		addsTo: ADU_ADDS_TO,
		costAddsTo: ADU_COST_ADDS_TO,
		steps: aduSteps,
		keys: ADU_KEYS,
		rentKey: 'aduRent',
		costKey: 'aduCost',
		title: 'The ADU',
		fieldNote: 'One more unit',
		name: 'the ADU',
		short: 'ADU',
		rentLabel: 'ADU rent',
		costLabel: 'Cost to build',
		returnLabel: 'Return on the ADU',
		build: 'build'
	},
	{
		id: 'bedroom',
		after: BEDROOM_AFTER,
		addsTo: BEDROOM_ADDS_TO,
		costAddsTo: {},
		steps: bedroomSteps,
		stepsFor: (id) => (BEDROOM_IN_RENT.has(id) ? bedroomSteps.slice(1) : bedroomSteps),
		inRent: BEDROOM_IN_RENT,
		keys: BEDROOM_KEYS,
		rentKey: 'bedRent',
		costKey: 'bedCost',
		title: 'The extra bedroom',
		fieldNote: 'One more bedroom',
		name: 'the extra bedroom',
		short: 'Extra bedroom',
		rentLabel: 'Extra rent',
		costLabel: 'Cost to add it',
		returnLabel: 'Return on the bedroom',
		build: 'add'
	}
];

function addonFigures(addon, values) {
	const rent = num(values[addon.rentKey]);
	const cost = num(values[addon.costKey]);
	const yearly = rent * 12 * (1 - RESERVES);
	return { rent, cost, yearly, back: cost && yearly ? (cost / yearly) * 12 : 0 };
}

function withAddonCash(ratio, yearly, cost, names) {
	if (/^(Cash to get started|Cash you put in|Cash in\b)/.test(ratio.label) && cost)
		return { ...ratio, label: `${ratio.label} · with ${names}`, value: ratio.value + cost };
	if (!/^Cash.on.cash/i.test(ratio.label) || !ratio.value || !cost || yearly == null) return ratio;
	const cash = (yearly * 100) / ratio.value;
	const value = cash + cost ? (yearly / (cash + cost)) * 100 : 0;
	return { ...ratio, label: `${ratio.label} · with the cost of ${names}`, value, up: value >= 0 };
}

export function withOptions(base, { subTo = false, adu = false, bedroom = false } = {}) {
	const useSubTo = subTo && canSubTo(base);
	const on = { adu, bedroom };
	const addons = ADDONS.filter((a) => on[a.id] && base.id in a.after);
	if (!useSubTo && !addons.length) return base;

	const steps = base.steps.flatMap((s) => {
		if (useSubTo && s.key === 'down') return [subDownStep];
		if (useSubTo && s.key === 'rate') return [subRateStep(s)];
		if (useSubTo && s.key === 'loanClosing') return [subToClosingStep(s)];
		if (useSubTo && s.key === 'pmi') return [subToPmiStep(s)];
		const extra = addons
			.filter((a) => a.after[base.id] === s.key)
			.flatMap((a) => a.stepsFor?.(base.id) ?? a.steps);
		return [s, ...extra];
	});

	const fields = (base.fields ?? []).map((f) => ({
		...f,
		keys: f.keys.map((k) => (useSubTo && k === 'down' ? 'subDown' : k))
	}));
	for (const a of addons) fields.push({ label: a.title, note: a.fieldNote, keys: a.keys });

	const mapped = (values) => {
		const next = useSubTo ? withSubToCosts(values) : { ...values };
		for (const a of addons) {
			const addsTo = a.addsTo[base.id] ?? [];
			for (const key of addsTo)
				if (key === addsTo[0] || filled(values[key]))
					next[key] = String(num(next[key]) + num(values[a.rentKey]));
			const costKey = a.costAddsTo[base.id];
			if (costKey) next[costKey] = String(num(next[costKey]) + num(values[a.costKey]));
		}
		return next;
	};

	const inTotal = (a) => (a.addsTo[base.id] ?? []).length > 0 || !!a.inRent?.has(base.id);

	const notes = (values) =>
		[
			useSubTo &&
				`Subject-to: seller’s loan at ${num(values.rate)}%, ${money(num(values.subDown))} to the seller`,
			...addons.map((a) => `${a.short} adds ${money(num(values[a.rentKey]))}/mo`)
		].filter(Boolean);

	return {
		...base,
		subTo: useSubTo,
		steps,
		fields,
		run(values) {
			const summary = base.run.call(base, mapped(values));
			return { ...summary, note: [...notes(values), summary.note].filter(Boolean).join(' · ') };
		},
		receipt(values) {
			const receipt = base.receipt.call(base, mapped(values));
			if (!addons.length) return receipt;
			const yearlyFor = (r, v) => {
				if (r.yearly != null) return r.yearly;
				const summary = base.run.call(base, mapped(v));
				return summary.per === '/mo' && summary.format === 'money' ? summary.value * 12 : null;
			};
			const figs = addons.map((a) => [a, addonFigures(a, values)]);
			const cost = figs.reduce((t, [, f]) => t + f.cost, 0);
			const names = addons.map((a) => a.name).join(' and ');
			return {
				...receipt,
				groups: [
					...receipt.groups,
					...figs.map(([a, f]) => ({
						label: a.title,
						lines: [
							{
								label: inTotal(a)
									? `${a.rentLabel} · counted above`
									: `${a.rentLabel} · not in the total`,
								amount: f.rent,
								kind: 'plain',
								needs: [a.rentKey],
								estimated: false
							},
							{
								label: a.costLabel,
								amount: f.cost,
								kind: 'plain',
								needs: [a.costKey],
								estimated: false
							}
						]
					}))
				],
				ratios: [
					...(receipt.ratios ?? []).map((r) =>
						withAddonCash(r, yearlyFor(receipt, values), cost, names)
					),
					...figs.map(([a, f]) => ({
						label: a.returnLabel,
						value: f.cost ? (f.yearly / f.cost) * 100 : 0,
						format: 'percent',
						up: f.yearly > 0
					}))
				]
			};
		},
		plain(values, subject) {
			const summary = base.run.call(base, mapped(values));
			const text = base.plain
				? base.plain.call(base, mapped(values), subject)
				: `${subject || 'This deal'}: ${summary.label.toLowerCase()} comes to ${formatValue(summary.value, summary.format)}${summary.per ? ' a month' : ''}.`;
			const extra = [];
			if (useSubTo)
				extra.push(
					`This assumes a subject-to deal: you take over the seller’s loan at ${num(values.rate)}% and pay them ${money(num(values.subDown))}. Have an attorney review it; the loan stays in the seller’s name.`
				);
			for (const a of addons) {
				const f = addonFigures(a, values);
				const name = a.name[0].toUpperCase() + a.name.slice(1);
				extra.push(
					`${name} adds ${money(f.rent)} a month${inTotal(a) ? ', included above' : ''}. At ${money(f.cost)} to ${a.build}, it pays for itself in about ${Math.round(f.back)} months after repairs and vacancy.`
				);
			}
			return [text, ...extra].filter(Boolean).join(' ');
		}
	};
}

const UNIT_RENT_IDS = new Set(['small-multifamily']);

export const unitRentKey = (i) => `unitRent${i + 1}`;
export const unitCountFor = (c, units) =>
	UNIT_RENT_IDS.has(c.id) ? Math.max(2, Math.min(4, Math.round(Number(units) || 2))) : 0;

export function splitRent(rent, count) {
	const each = Math.round((Number(rent) || 0) / count);
	return Object.fromEntries(
		Array.from({ length: count }, (_, i) => [unitRentKey(i), each ? String(each) : ''])
	);
}

export function withUnitRents(calculator, units) {
	const count = unitCountFor(calculator, units);
	if (!count) return calculator;
	const keys = Array.from({ length: count }, (_, i) => unitRentKey(i));
	const unitSteps = keys.map((key, i) => ({
		key,
		label: `Unit ${i + 1} rent`,
		hint: i === 0 ? 'One unit at a time. Use today’s lease, or what similar units rent for.' : '',
		question: `What does unit ${i + 1} rent for each month?`,
		prefix: '$',
		suffix: '/mo',
		placeholder: '1,400'
	}));
	const mapped = (values) =>
		keys.some((k) => filled(values[k]))
			? { ...values, rent: String(keys.reduce((t, k) => t + num(values[k]), 0)) }
			: values;
	return {
		...calculator,
		steps: calculator.steps.flatMap((s) => (s.key === 'rent' ? unitSteps : [s])),
		fields: (calculator.fields ?? []).map((f) => ({
			...f,
			keys: f.keys.flatMap((k) => (k === 'rent' ? keys : [k]))
		})),
		run: (values) => calculator.run(mapped(values)),
		receipt: (values) => calculator.receipt(mapped(values)),
		plain: calculator.plain
			? (values, subject) => calculator.plain(mapped(values), subject)
			: undefined
	};
}
