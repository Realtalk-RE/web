export const EPISODE_DEALS = {
	'sample-deal-deep-dive': {
		show: 'The David Greene Show',
		title: 'Deal Deep Dive: a Cleveland duplex',
		calculator: 'cash-flow',
		values: { price: '180000', down: '25', rate: '7', rent: '1650', tax: '250', ins: '110' }
	}
};

export const dealForEpisode = (id) => EPISODE_DEALS[id] ?? null;

export function episodeDealHref(id) {
	const deal = dealForEpisode(id);
	if (!deal) return '';
	const params = new URLSearchParams({ ...deal.values, from: 'episode', ep: id });
	return `/analyze/${deal.calculator}?${params}`;
}
