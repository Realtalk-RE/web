import { findCalculator } from '#lib/calculators/index.js';
import { calculationFor } from '#lib/calculators/reviewDeal.js';
import { addressKey } from '#lib/calculators/addressKey.js';
import { money } from '#lib/components/Calculator/cashFlow.js';
import { cityState, dealSpecs } from './dealEmbed.js';

const KEY_NUMBERS = [
	['price', 'Price'],
	['value', 'Value'],
	['arv', 'Sells for'],
	['rent', 'Rent']
];
const ROWS = 2;

const day = (iso) => {
	const at = new Date(iso);
	return Number.isNaN(at.getTime())
		? ''
		: at.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const asText = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {})
			.filter(([key]) => key !== 'address')
			.map(([key, value]) => [key, String(value)])
	);

export function calculationPicks(results) {
	return results.flatMap((r) => {
		const calculator = findCalculator(r.id);
		if (!calculator) return [];
		return {
			kind: 'calculation',
			key: r.at,
			icon: calculator.icon ?? 'calculator',
			title: r.name,
			value: r.value,
			up: r.up === true,
			note: [r.label, day(r.at)].filter(Boolean).join(' · '),
			rows: KEY_NUMBERS.filter(([key]) => Number(r.values?.[key]))
				.slice(0, ROWS)
				.map(([key, label]) => ({ label, value: money(Number(r.values[key])) })),
			search: r.title ?? '',
			calculation: calculationFor(calculator, asText(r.values))
		};
	});
}

const publicPhoto = (url) => (/^https:\/\//.test(url ?? '') ? url : '');

function savedPick(p) {
	const [street] = String(p.address).split(',');
	const place = cityState(p.address);
	const rooms = dealSpecs(p.details);
	const image = publicPhoto(p.image);
	return {
		kind: 'property',
		key: `saved:${addressKey(p.address)}`,
		title: street,
		value: money(Number(p.price)),
		note: rooms || place,
		image,
		search: p.address,
		listing: {
			id: '',
			title: place || 'Property',
			specs: [rooms, place].filter(Boolean).join(' · '),
			price: Number(p.price),
			rent: Number(p.rent) || undefined,
			image,
			imageAlt: image ? 'Photo of the property' : ''
		}
	};
}

const listingPick = (l) => ({
	kind: 'property',
	key: `listing:${l.id}`,
	title: l.title,
	value: money(l.price),
	note: l.specs,
	image: l.image ?? '',
	search: [l.address, l.city, l.state].filter(Boolean).join(' '),
	listing: {
		id: l.id,
		title: l.title,
		specs: l.specs,
		price: l.price,
		originalPrice: l.originalPrice,
		rent: l.rent,
		image: l.image,
		imageAlt: l.imageAlt
	}
});

export const propertyPicks = (saved, listings) => [
	...saved.filter((p) => p.address && Number(p.price) > 0).map(savedPick),
	...listings.filter((l) => l.price > 0).map(listingPick)
];
