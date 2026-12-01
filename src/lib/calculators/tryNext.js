import { ALIASES, findCalculator, pages } from './index.js';

// "Try next" under every result: three tools that pick up where this one stops.
// Each link carries the numbers already typed into any box the next tool also asks for,
// so the visitor keeps going without typing them again. `label` replaces the heading;
// `carry(calculator, values)` adds numbers worked out from this result.
export const TRY_NEXT = {
	'cash-flow': { to: ['rental-strategy', 'dscr', 'freedom-number'] },
	'cap-rate': { to: ['cash-flow', 'commercial', 'max-offer'] },
	brrrr: { to: ['brrrr-scale', 'refinance', 'cash-flow'] },
	dscr: { to: ['cash-flow', 'max-offer', 'refinance'] },
	'house-hack': { to: ['small-multifamily', 'home-cost', 'build-a-portfolio'] },
	flip: { to: ['brrrr', 'rehab', 'taxes'] },
	'mid-term': { to: ['short-term', 'rental-strategy', 'cash-flow'] },
	'short-term': { to: ['mid-term', 'rental-strategy', 'cash-flow'] },
	'rental-strategy': { to: ['section-8-cash-flow', 'better-than-cash-flow', 'max-offer'] },
	'better-than-cash-flow': { to: ['sell-or-keep', 'taxes', 'brrrr-scale'] },
	'small-multifamily': { to: ['house-hack', 'commercial', 'cash-flow'] },
	'max-offer': { to: ['cash-flow', 'rehab', 'dscr'] },
	'rent-vs-buy': { to: ['afford', 'home-cost', 'house-hack'] },
	afford: { to: ['when-can-i-buy', 'home-cost', 'house-hack'] },
	refinance: { to: ['sell-or-keep', 'brrrr', 'cash-flow'] },
	'sell-or-keep': { to: ['refinance', 'better-than-cash-flow', 'taxes'] },
	rehab: {
		label: 'Use this rehab budget',
		to: ['brrrr', 'flip', 'better-than-cash-flow'],
		carry: (c, v) => ({ rehab: String(Math.round(c.figures(v).total)) })
	},
	'brrrr-scale': { to: ['freedom-number', 'brrrr', 'refinance'] },
	commercial: { to: ['cap-rate', 'small-multifamily', 'dscr'] },
	'home-cost': { to: ['afford', 'rent-vs-buy', 'house-hack'] },
	'section-8-cash-flow': { to: ['cash-flow', 'rental-strategy', 'small-multifamily'] },
	'freedom-number': { to: ['cash-flow', 'brrrr-scale', 'build-a-portfolio'] },
	'when-can-i-buy': { to: ['afford', 'house-hack', 'cash-flow'] },
	taxes: { to: ['better-than-cash-flow', 'sell-or-keep', 'cash-flow'] }
};

// A box that shares a name but not a meaning (House hack's rent is only the other units',
// Refinance's rate is the new loan's) is listed as null in ALIASES and never carried.
// The same number under a different name: the next tool's box ← this tool's boxes,
// first one typed wins.
const SAME_AS = {
	rent: ['rent', 'ltrRent', 'marketRent'],
	ltrRent: ['ltrRent', 'rent', 'marketRent'],
	marketRent: ['marketRent', 'rent', 'ltrRent'],
	value: ['value', 'arv'],
	// Cash you'd put into deals counts as equity for the freedom number.
	equity: ['equity', 'cash'],
	saved: ['saved', 'cash']
};

const isNumber = (v) => /^\d+(\.\d+)?$/.test(String(v ?? ''));

/** The Try next links for a calculator's result, each with its numbers carried over. */
export function tryNextFor(calculator, values) {
	const plan = TRY_NEXT[calculator?.id];
	if (!plan) return null;
	const extra = plan.carry ? plan.carry(calculator, values) : {};
	const links = plan.to
		.map((id) => {
			const target = findCalculator(id);
			if (!target) {
				const page = pages.find((p) => p.id === id);
				return page && { id, name: page.name, why: page.note, href: `/analyze/${id}` };
			}
			const params = new URLSearchParams();
			for (const { key } of target.steps) {
				if (ALIASES[id]?.[key] === null) continue;
				const from = (SAME_AS[key] ?? [key]).find((k) => isNumber(values[k]));
				if (from) params.set(key, String(values[from]));
				if (key in extra) params.set(key, extra[key]);
			}
			if ([...params].length) params.set('from', 'property');
			const query = String(params);
			return {
				id,
				name: target.name,
				why: target.note ?? target.pitch,
				href: `/analyze/${id}${query ? `?${query}` : ''}`
			};
		})
		.filter(Boolean);
	return { label: plan.label ?? 'Try next', links };
}
