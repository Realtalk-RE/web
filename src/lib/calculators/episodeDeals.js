// "Run this deal": the deals talked through on the shows, so listeners can open the calculator
// with the episode's numbers filled in and change them. Key each entry by the episode's id (the
// part of /podcasts/<id> after the slash). Every number is a box key on that calculator.
//
// For Jason / the show team: this file is the stand-in until episodes carry a deal from the
// CMS. A new Deal Deep Dive gets one entry here; nothing else changes.
export const EPISODE_DEALS = {
	// A preview entry, so /analyze/cash-flow?from=episode&ep=sample-deal-deep-dive shows the banner.
	'sample-deal-deep-dive': {
		show: 'The David Greene Show',
		title: 'Deal Deep Dive: a Cleveland duplex',
		calculator: 'cash-flow',
		values: { price: '180000', down: '25', rate: '7', rent: '1650', tax: '250', ins: '110' }
	}
};

export const dealForEpisode = (id) => EPISODE_DEALS[id] ?? null;

/** The calculator link for an episode's deal, already run, with the banner. */
export function episodeDealHref(id) {
	const deal = dealForEpisode(id);
	if (!deal) return '';
	const params = new URLSearchParams({ ...deal.values, from: 'episode', ep: id });
	return `/analyze/${deal.calculator}?${params}`;
}
