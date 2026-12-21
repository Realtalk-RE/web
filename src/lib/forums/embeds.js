import { findCalculator } from '#lib/calculators/index.js';
import { calculationHref } from '#lib/calculators/reviewDeal.js';
import { money } from '#lib/components/Calculator/cashFlow.js';
import { withoutDeal } from './dealEmbed.js';
import { placeLabelled } from '#lib/places/resolve.js';
import { placeLinks } from '#lib/places/links.js';

const RECEIPT_CALCULATOR = 'cash-flow';

const receiptDate = (when) => {
	const date = when ? new Date(when) : new Date();
	return Number.isNaN(date.getTime())
		? ''
		: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export function calcReceipt(calculation, createdAt) {
	const { calculator: id, ...typed } = withoutDeal(calculation);
	const calculator = findCalculator(id) ?? findCalculator(RECEIPT_CALCULATOR);
	const values = { ...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])), ...typed };
	const price = Number(values.price);
	return {
		receipt: calculator.receipt(values),
		summary: calculator.run(values),
		title: `${calculator.name} receipt`,
		place: price ? money(price) : '',
		date: receiptDate(createdAt),
		sourcesLabel: 'Run it yourself',
		sourcesHref: calculationHref({ calculator: calculator.id, ...values })
	};
}

export function propertyEmbed(post) {
	const place = placeLabelled(post.cityLabel);
	return {
		...post.embed.property,
		cityLabel: post.cityLabel,
		cityHref: placeLinks(place)?.storefront.href ?? '',
		location: place?.center,
		approximate: true
	};
}

export const profileHref = (handle) => `/profile/${encodeURIComponent(handle)}`;
