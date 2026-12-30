import { ALIASES, findCalculator, pages } from './index.js';

export const TRY_NEXT = {
	rehab: {
		label: 'Use this rehab budget',
		to: ['brrrr', 'flip', 'better-than-cash-flow'],
		carry: (c, v) => ({ rehab: String(Math.round(c.figures(v).total)) })
	}
};

const SAME_AS = {
	rent: ['rent', 'ltrRent', 'marketRent'],
	ltrRent: ['ltrRent', 'rent', 'marketRent'],
	marketRent: ['marketRent', 'rent', 'ltrRent'],
	value: ['value', 'arv'],
	equity: ['equity', 'cash'],
	saved: ['saved', 'cash']
};

const isNumber = (v) => /^\d+(\.\d+)?$/.test(String(v ?? ''));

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
