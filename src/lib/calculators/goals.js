import { formatValue } from '#lib/components/Calculator/calculators.js';

// Plan tab goal tools: not one house, but where you're headed and when you get there.
// Blank boxes use the number the box suggests (the placeholder), and the note says so.

const blank = (v) => v === '' || v == null;
const money = (v) => formatValue(v, 'money');
const MAX_MONTHS = 600; // 50 years; past this we just say "over 50 years"
const CLOSING = 0.03; // closing costs, 3% of the price, as on every other calculator

const step = (key, label, hint, question, prefix, suffix, placeholder) => ({
	key,
	label,
	hint,
	question,
	prefix,
	suffix,
	placeholder,
	canSkip: true
});

// The suggested value from a step's placeholder, used when the box is left blank.
const suggested = (calculator, key) =>
	Number(String(calculator.steps.find((s) => s.key === key)?.placeholder ?? '').replace(/,/g, ''));

function read(calculator, values, keys) {
	const out = {};
	const guessed = [];
	for (const key of keys) {
		const typed = !blank(values[key]);
		out[key] = typed ? Math.max(0, Number(values[key]) || 0) : suggested(calculator, key);
		if (!typed) guessed.push(key);
	}
	return { ...out, guessed };
}

export function monthsText(months) {
	if (!Number.isFinite(months) || months > MAX_MONTHS) return 'over 50 years';
	if (months <= 0) return 'now';
	if (months < 24) return `${months} ${months === 1 ? 'month' : 'months'}`;
	const years = Math.round((months / 12) * 10) / 10;
	return `${years % 1 ? years.toFixed(1) : years} years`;
}

function monthFrom(months, now = new Date()) {
	if (!Number.isFinite(months) || months > MAX_MONTHS) return '';
	const d = new Date(now.getFullYear(), now.getMonth() + months, 1);
	return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

const line = (label, amount, kind, needs, estimated = false) => ({
	label,
	amount,
	kind,
	needs,
	estimated
});

const assumed = (labels, guessed) => {
	const list = guessed.map((k) => labels[k]).filter(Boolean);
	return list.length ? `We assumed ${list.join(', ')}` : '';
};

// New savings go into rentals with this much down, so each dollar saved buys four in property.
const NEW_BUY_DOWN = 0.25;

export const freedomCalculator = {
	id: 'freedom-number',
	name: 'Your freedom number',
	note: 'The equity that covers your bills',
	pitch:
		'How much equity it takes for paid-off rentals to cover what you spend each month, and about how long until your equity grows that big.',
	icon: 'star',
	title: 'Your goal',
	source:
		'Your numbers. Savings go into more rentals with 25% down. Loan paydown and rent along the way aren’t counted, so real life should beat it.',
	steps: [
		step(
			'spend',
			'Monthly spending to cover',
			'Everything your household spends in a month: housing, food, cars, insurance, the rest.',
			'How much do you spend in a month?',
			'$',
			'/mo',
			'6,000'
		),
		step(
			'yield',
			'What paid-off rentals earn',
			'Rent left after taxes, insurance, repairs and management, as a % of the value each year. That’s the cap rate; 5–8% is common.',
			'What do paid-off rentals earn a year where you’d buy?',
			'',
			'%',
			'6'
		),
		step(
			'equity',
			'Equity today',
			'What your properties are worth minus what you owe, plus cash you’ve saved to invest.',
			'How much equity do you have today?',
			'$',
			'',
			'50,000'
		),
		step(
			'owned',
			'What your properties are worth',
			'Today’s value of everything you own, your home included if it’s part of the plan.',
			'What are your properties worth today?',
			'$',
			'',
			'250,000'
		),
		step(
			'growth',
			'Appreciation a year',
			'How much values rise each year. About 4% is the long-run U.S. average.',
			'How much do values rise each year?',
			'',
			'%',
			'4'
		),
		step(
			'saving',
			'Saved each month',
			'What you put toward more rentals every month.',
			'How much can you save each month?',
			'$',
			'/mo',
			'1,500'
		)
	],
	fields: [
		{ label: 'Your goal', keys: ['spend', 'yield'] },
		{ label: 'What you have', keys: ['equity', 'owned'] },
		{ label: 'How it grows', keys: ['growth', 'saving'] }
	],
	figures(values) {
		const v = read(this, values, ['spend', 'yield', 'equity', 'owned', 'growth', 'saving']);
		const needed = v.yield > 0 ? (v.spend * 12) / (v.yield / 100) : Infinity;
		// Month by month: values rise, and each month's savings buy more property with 25% down.
		const monthly = (1 + v.growth / 100) ** (1 / 12) - 1;
		let equity = v.equity;
		let value = v.owned;
		let months = 0;
		if (Number.isFinite(needed)) {
			while (equity < needed && months <= MAX_MONTHS) {
				months += 1;
				const gain = value * monthly;
				value += gain + v.saving / NEW_BUY_DOWN;
				equity += gain + v.saving;
			}
		}
		const reached = Number.isFinite(needed) && equity >= needed;
		return {
			...v,
			needed,
			stillToGrow: Number.isFinite(needed) ? Math.max(0, needed - v.equity) : 0,
			paysNow: (v.equity * v.yield) / 100 / 12,
			months: reached ? months : Infinity,
			worthAtGoal: reached ? value : 0
		};
	},
	assumedNote(f) {
		return assumed(
			{
				spend: `${money(f.spend)}/mo spending`,
				yield: `paid-off rentals earn ${f.yield}%`,
				equity: `${money(f.equity)} equity`,
				owned: `${money(f.owned)} in property`,
				growth: `${f.growth}% appreciation`,
				saving: `${money(f.saving)}/mo saved`
			},
			f.guessed
		);
	},
	run(values) {
		const f = this.figures(values);
		const when = monthFrom(f.months);
		const extra = this.assumedNote(f);
		const done = f.months === 0;
		return {
			label: !Number.isFinite(f.needed)
				? 'Add what rentals earn to see it'
				: done
					? 'You’re already there'
					: 'Your freedom number',
			value: Number.isFinite(f.needed) ? f.needed : 0,
			format: 'money',
			per: '',
			up: done,
			note: [
				!Number.isFinite(f.needed) || done
					? ''
					: Number.isFinite(f.months)
						? `About ${monthsText(f.months)} to get there${when ? `, around ${when}` : ''}`
						: 'At this pace it takes over 50 years',
				extra
			]
				.filter(Boolean)
				.join(' · '),
			rows: [
				{ label: 'Equity it takes', amount: Number.isFinite(f.needed) ? f.needed : 0, lead: true },
				{ label: 'Equity today', amount: f.equity },
				{ label: 'Still to grow', amount: f.stillToGrow },
				{ label: 'Today’s equity, paid off, pays a month', amount: f.paysNow }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const needed = Number.isFinite(f.needed) ? f.needed : 0;
		return {
			groups: [
				{
					label: 'Your goal',
					lines: [
						line('Monthly spending × 12', f.spend * 12, 'plain', ['spend']),
						line(`÷ ${f.yield}% a year from paid-off rentals`, needed, 'plain', ['spend', 'yield'])
					]
				},
				{
					label: 'Getting there',
					lines: [
						line('Equity today', f.equity, 'plain', ['equity']),
						line(`Appreciation, first year · ${f.growth}%`, (f.owned * f.growth) / 100, 'plain', [
							'owned',
							'growth'
						]),
						line('Saved a year, into rentals with 25% down', f.saving * 12, 'plain', ['saving'])
					]
				}
			],
			totalNote: 'equity it takes'
		};
	},
	plain(values) {
		const f = this.figures(values);
		if (!Number.isFinite(f.needed))
			return 'Tell us what paid-off rentals earn where you’d buy and we’ll work out your number.';
		const goal = `To cover ${money(f.spend)} a month, paid-off rentals earning ${f.yield}% a year need ${money(f.needed)} of equity. Once you have it, you can pay off loans or trade into free-and-clear rentals and live on the rent.`;
		if (f.months === 0) return `${goal} You have ${money(f.equity)}, so you’re already there.`;
		if (!Number.isFinite(f.months))
			return `${goal} At this pace it takes over 50 years, so try saving more or buying where values grow faster.`;
		return `${goal} You have ${money(f.equity)}. With ${money(f.owned)} of property rising ${f.growth}% a year and ${money(f.saving)} a month going into more rentals, you’d get there in about ${monthsText(f.months)}${monthFrom(f.months) ? `, around ${monthFrom(f.months)}` : ''}, owning about ${money(f.worthAtGoal)} of property. Leverage does the heavy lifting: appreciation grows the whole value, not just your share.`;
	}
};

export const buyWhenCalculator = {
	id: 'when-can-i-buy',
	name: 'When can I buy?',
	note: 'Save for your first deal',
	pitch:
		'The cash your first purchase takes (down payment, closing costs and a cushion), and the month you’ll have it at the rate you save.',
	icon: 'calendar',
	title: 'Your first deal',
	source: 'Closing costs at 3% of the price. Savings interest isn’t counted.',
	steps: [
		step(
			'price',
			'Purchase price',
			'What the house you’re aiming for costs.',
			'What price are you aiming for?',
			'$',
			'',
			'180,000'
		),
		step(
			'down',
			'Down payment',
			'Most investor loans want 20–25%. Living in it, FHA can be 3.5%.',
			'How much will you put down?',
			'',
			'%',
			'25'
		),
		step(
			'cushion',
			'Cash to keep after closing',
			'For repairs and empty months. Lenders often want a few months of payments in the bank.',
			'How much do you want left over after you buy?',
			'$',
			'',
			'5,000'
		),
		step(
			'saved',
			'Saved today',
			'What you have toward this purchase now.',
			'How much have you saved so far?',
			'$',
			'',
			'15,000'
		),
		step(
			'saving',
			'Saved each month',
			'What you can put away every month.',
			'How much can you save each month?',
			'$',
			'/mo',
			'1,500'
		)
	],
	fields: [
		{ label: 'The house', keys: ['price', 'down', 'cushion'] },
		{ label: 'Your savings', keys: ['saved', 'saving'] }
	],
	figures(values) {
		const v = read(this, values, ['price', 'down', 'cushion', 'saved', 'saving']);
		const downCash = v.price * Math.min(100, v.down) * 0.01;
		const closing = v.price * CLOSING;
		const needed = downCash + closing + v.cushion;
		const gap = Math.max(0, needed - v.saved);
		const months = gap === 0 ? 0 : v.saving > 0 ? Math.ceil(gap / v.saving) : Infinity;
		return { ...v, downCash, closing, needed, gap, months };
	},
	run(values) {
		const f = this.figures(values);
		const when = monthFrom(f.months);
		const extra = assumed(
			{
				price: `a ${money(f.price)} house`,
				down: `${f.down}% down`,
				cushion: `${money(f.cushion)} left after closing`,
				saved: `${money(f.saved)} saved`,
				saving: `${money(f.saving)}/mo saved`
			},
			f.guessed
		);
		return {
			label:
				f.months === 0
					? 'You have enough to buy now'
					: Number.isFinite(f.months)
						? `Ready in ${monthsText(f.months)}${when ? `, around ${when}` : ''}`
						: 'Add what you save each month to see when',
			value: f.needed,
			format: 'money',
			per: '',
			up: f.months === 0,
			note: ['Cash it takes to buy', extra].filter(Boolean).join(' · '),
			rows: [
				{ label: 'Down payment', amount: f.downCash, lead: true },
				{ label: 'Closing costs, 3%', amount: f.closing, estimated: true },
				{ label: 'Cash left after closing', amount: f.cushion },
				{ label: 'Still to save', amount: f.gap }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'Cash it takes',
					lines: [
						line(`Down payment · ${f.down}%`, f.downCash, 'out', ['price', 'down']),
						line('Closing costs · 3% of price', f.closing, 'out', ['price'], true),
						line('Cash left after closing', f.cushion, 'out', ['cushion'])
					]
				},
				{
					label: 'Your savings',
					lines: [
						line('Saved today', f.saved, 'plain', ['saved']),
						line('Still to save', f.gap, 'plain', ['saved']),
						line('Saved each month', f.saving, 'plain', ['saving'])
					]
				}
			],
			totalNote: 'cash to buy'
		};
	},
	plain(values) {
		const f = this.figures(values);
		const start = `A ${money(f.price)} house with ${f.down}% down takes about ${money(f.needed)}: ${money(f.downCash)} down, ${money(f.closing)} in closing costs and ${money(f.cushion)} to keep after.`;
		if (f.months === 0) return `${start} You already have ${money(f.saved)}, so you could buy now.`;
		if (!Number.isFinite(f.months))
			return `${start} You have ${money(f.saved)}. Add what you can save each month to see when you’ll get there.`;
		return `${start} You have ${money(f.saved)}, so ${money(f.gap)} to go. Saving ${money(f.saving)} a month, that’s about ${monthsText(f.months)}${monthFrom(f.months) ? `, around ${monthFrom(f.months)}` : ''}. A house hack with a low down payment could get you there sooner.`;
	}
};

export const goalCalculators = [freedomCalculator, buyWhenCalculator];
