const isNumber = (n) => typeof n === 'number' && Number.isFinite(n);

export const money = (n) => (isNumber(n) ? `$${n.toLocaleString('en-US')}` : '—');

export function monthLabel(month) {
	if (!/^\d{4}-\d{2}$/.test(month ?? '')) return '';
	return new Date(`${month}-01T00:00:00`).toLocaleDateString('en-US', {
		month: 'short',
		year: 'numeric'
	});
}

export function growthLabel(percent) {
	if (!isNumber(percent)) return '';
	return `${percent >= 0 ? '+' : '−'}${Math.abs(percent).toFixed(1)}%`;
}

export function keyFigures(profile) {
	if (!profile) return [];
	const figures = [];
	if (isNumber(profile.median_price))
		figures.push({ label: 'Median price', value: money(profile.median_price) });
	if (isNumber(profile.median_rent))
		figures.push({ label: 'Median rent', value: `${money(profile.median_rent)}/mo` });
	if (isNumber(profile.rent_growth_1y))
		figures.push({
			label: 'Rent, 1 year',
			value: growthLabel(profile.rent_growth_1y),
			tone: profile.rent_growth_1y > 0 ? 'up' : undefined
		});
	return figures;
}

export function figuresSource(profiles) {
	const list = profiles.filter(Boolean);
	const sources = new Map();
	for (const profile of list)
		for (const source of profile.sources ?? []) sources.set(source.name, source.url ?? '');
	const months = list
		.flatMap((p) => [p.price_month, p.rent_month])
		.filter(Boolean)
		.sort();
	return {
		sources: [...sources].map(([name, href]) => ({ name, href })),
		asOf: monthLabel(months.at(-1))
	};
}
