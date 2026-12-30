const time = (reminder) => new Date(reminder.at).getTime();

const GROUPS = [
	{ id: 'watch', label: 'Watching', stages: ['watch', 'analyze'] },
	{ id: 'offer', label: 'Offers', stages: ['offer'] },
	{ id: 'escrow', label: 'Escrow', stages: ['escrow'] }
];

const STAGES = GROUPS.flatMap((group) => group.stages);

export const onWatchlist = (deal) => STAGES.includes(deal.stage);

export const watchlistHref = (dealId) => `/watchlist?${new URLSearchParams({ home: dealId })}`;

export function groupHomes(deals, due) {
	const waiting = new Map();
	for (const reminder of due.toSorted((a, b) => time(a) - time(b))) {
		if (!waiting.has(reminder.dealId)) waiting.set(reminder.dealId, waiting.size);
	}
	const homes = deals.filter(onWatchlist);
	const now = homes
		.filter((deal) => waiting.has(deal.id))
		.toSorted((a, b) => waiting.get(a.id) - waiting.get(b.id));
	const rest = homes.filter((deal) => !waiting.has(deal.id));
	return [
		{ id: 'due', label: 'Follow up now', deals: now },
		...GROUPS.map(({ id, label, stages }) => ({
			id,
			label,
			deals: rest.filter((deal) => stages.includes(deal.stage))
		}))
	].filter((group) => group.deals.length);
}
