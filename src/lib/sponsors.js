const devSample = {
	id: 'dev-sample',
	topics: [],
	sponsor: 'Your business',
	title: 'Reach investors reading this story',
	body: 'Sample sponsored card. It only shows in development.',
	actionLabel: 'Learn more',
	href: 'https://example.com',
	tiles: [{ icon: 'bank', tone: 'ink' }]
};

export const sponsors = import.meta.env?.DEV ? [devSample] : [];

export function sponsorFor(topicId, list = sponsors) {
	const match = list.find((s) => s.topics.includes(topicId));
	return match ?? list.find((s) => s.topics.length === 0) ?? null;
}
