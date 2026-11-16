// The five news topics, as the server classifies them (apps/server internal/articles
// Topics). Each has its own page at /topics/<id>; the news home ("Today") links to all five.
export const topics = [
	{ id: 'market', label: 'Market' },
	{ id: 'rates', label: 'Rates' },
	{ id: 'policy', label: 'Policy' },
	{ id: 'local', label: 'Local' },
	{ id: 'investing', label: 'Investing' }
].map((t) => ({ ...t, href: `/topics/${t.id}` }));

/** The topic with this URL id, or undefined. */
export const topicFor = (id) => topics.find((t) => t.id === id);
