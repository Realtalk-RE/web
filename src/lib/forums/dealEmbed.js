import { findCalculator } from '#lib/calculators/index.js';
import { calculationHref } from '#lib/calculators/reviewDeal.js';

const PREFIX = 'deal_';

const plain = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {})
			.filter(([, v]) => v !== '' && v != null && typeof v !== 'object')
			.map(([k, v]) => [k, String(v)])
	);

export function dealSpecs(details) {
	const d = details ?? {};
	return [
		d.bedrooms && `${d.bedrooms} bd`,
		d.bathrooms && `${d.bathrooms} ba`,
		d.squareFeet && `${Number(d.squareFeet).toLocaleString('en-US')} sqft`
	]
		.filter(Boolean)
		.join(' · ');
}

export function cityState(address) {
	const parts = String(address ?? '')
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);
	if (parts.length < 3) return '';
	const state = parts.at(-1).split(/\s+/)[0];
	return state ? `${parts.at(-2)}, ${state}` : '';
}

export function dealCalculation(deal) {
	const photo = /^https:\/\//.test(deal.image ?? '') ? deal.image : '';
	const specs = dealSpecs(deal.details);
	return {
		calculator: deal.calc?.id ?? 'cash-flow',
		...plain(deal.calc?.values ?? deal.numbers),
		...(deal.title && { [`${PREFIX}address`]: deal.title }),
		...(photo && { [`${PREFIX}photo`]: photo }),
		...(specs && { [`${PREFIX}specs`]: specs })
	};
}

export function withoutDeal(calculation) {
	return Object.fromEntries(
		Object.entries(calculation ?? {}).filter(([key]) => !key.startsWith(PREFIX))
	);
}

export function dealProperty(calculation) {
	const c = calculation ?? {};
	const address = c[`${PREFIX}address`];
	if (!address) return null;
	const calculator = findCalculator(c.calculator) ?? findCalculator('cash-flow');
	const values = {
		...Object.fromEntries(calculator.steps.map((step) => [step.key, ''])),
		...withoutDeal(c)
	};
	const price = Number(c.price);
	const rent = Number(c.rent);
	const run = price && rent ? calculator.run(values) : null;
	const result = run?.label === 'Cash flow' ? { cashFlow: run.value } : null;
	return {
		image: c[`${PREFIX}photo`] ?? '',
		imageAlt: address,
		near: address,
		price: price || undefined,
		rent: rent || undefined,
		costs: result ? Math.round(rent - result.cashFlow) : undefined,
		cashFlow: result ? Math.round(result.cashFlow) : undefined,
		specs: [c[`${PREFIX}specs`], cityState(address)].filter(Boolean).join(' · '),
		caption: address,
		sourcesHref: calculationHref(withoutDeal(c))
	};
}
