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

export function plusBenefits(limits) {
	return [
		`Every story and market, past the ${limits.article} free a month`,
		`Unlimited deal checks, not ${limits.calculator} a month`,
		'Full market reports, every neighborhood and side-by-side comparisons',
		'Badges stay free on every plan'
	];
}

export function planChart(prices) {
	const monthly = prices?.monthly;
	const yearly = prices?.yearly;
	const plans = [];
	if (yearly) {
		const perMonth = formatAmount({ ...yearly, unit_amount: Math.round(yearly.unit_amount / 12) });
		const saved = monthly
			? Math.round((1 - yearly.unit_amount / (monthly.unit_amount * 12)) * 100)
			: 0;
		plans.push({
			id: 'yearly',
			label: 'Yearly',
			price: formatAmount(yearly),
			unit: '/year',
			note: `${perMonth} a month, billed yearly`,
			badge: saved > 0 ? `Save ${saved}%` : '',
			best: true,
			cta: 'Get yearly'
		});
	}
	if (monthly) {
		plans.push({
			id: 'monthly',
			label: 'Monthly',
			price: formatAmount(monthly),
			unit: '/month',
			note: 'Billed monthly',
			badge: '',
			best: !yearly,
			cta: 'Get monthly'
		});
	}
	return plans;
}
