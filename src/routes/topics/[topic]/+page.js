import { error } from '@sveltejs/kit';
import { topicFor } from '#lib/topics.js';
import { coveredMarketFor } from '#lib/market/feed.js';

export function load({ params, url }) {
	const topic = topicFor(params.topic);
	if (!topic) error(404, 'No such topic');
	return { topic, market: coveredMarketFor(url.searchParams.get('market')) };
}
