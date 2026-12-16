const PREFS_KEY = 'rt-feed-prefs';
const NEWS_TOPICS = ['market', 'rates', 'policy', 'local', 'investing'];
const OWNER_GOALS = new Set(['owners', 'peers']);
const FIX_TYPES = new Set(['flipping', 'brrrr']);
const GROWTH_TYPES = new Set(['land', 'commercial', 'multifamily']);

const unique = (list) => [...new Set(list)];

export function feedPrefsFor({ experience, doors, investType, timeline, location, goals }, cities) {
	const owns = doors !== '' && doors !== 'none';
	const buying = timeline === 'now' || timeline === 'soon';
	const news = ['market', 'rates'];
	if (experience !== 'expert') news.push('investing');
	if (experience === 'expert' || investType === 'commercial') news.push('policy');
	if (location || cities.length) news.push('local');
	const tools = [];
	if (experience !== 'expert' || buying) tools.push('numbers');
	if (owns || experience === 'expert') tools.push('portfolio');
	const details = ['rents', 'rates'];
	if (goals.some((goal) => OWNER_GOALS.has(goal)) || owns) details.push('forums');
	if (experience === 'new') details.push('podcast');
	return {
		news: unique(news).filter((id) => NEWS_TOPICS.includes(id)),
		tools: tools.length ? unique(tools) : ['numbers', 'portfolio'],
		details: unique(details)
	};
}

export function goalFor(investType) {
	if (FIX_TYPES.has(investType)) return 'fixrefi';
	if (GROWTH_TYPES.has(investType)) return 'appreciation';
	return 'cashflow';
}

export function seedFeedPrefs(storage, journey, cities) {
	try {
		if (storage.getItem(PREFS_KEY)) return false;
		storage.setItem(PREFS_KEY, JSON.stringify(feedPrefsFor(journey, cities)));
		return true;
	} catch {
		return false;
	}
}
