export const topics = [
	{ id: 'market', label: 'Market' },
	{ id: 'rates', label: 'Rates' },
	{ id: 'policy', label: 'Policy' },
	{ id: 'local', label: 'Local' },
	{ id: 'investing', label: 'Investing' }
].map((t) => ({ ...t, href: `/topics/${t.id}` }));

export const topicFor = (id) => topics.find((t) => t.id === id);
