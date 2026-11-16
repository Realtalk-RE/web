import { cached } from '#lib/cache.js';

export function loadMembershipPrices() {
	return cached('membership:prices', async () => {
		const res = await fetch('/api/v1/membership/prices');
		if (!res.ok) throw new Error('Could not load pricing.');
		return res.json();
	});
}

export function formatAmount(price) {
	if (!price) return '';
	return (price.unit_amount / 100).toLocaleString(undefined, {
		style: 'currency',
		currency: price.currency || 'usd'
	});
}

export function formatPrice(price) {
	const amount = formatAmount(price);
	if (!amount) return '';
	return price.interval === 'year' ? `${amount}/year` : `${amount}/month`;
}

export function plusNote(prices, lead = '') {
	const monthly = formatAmount(prices?.monthly);
	const cost = monthly
		? `Plus is ${monthly} a month, one flat price with no per-door fees.`
		: 'One flat price, no per-door fees.';
	return [lead, cost, 'Free keeps working, and you can cancel in one click.']
		.filter(Boolean)
		.join(' ');
}
