import { error } from '@sveltejs/kit';
import { topicFor } from '#lib/topics.js';

export function load({ params }) {
	const topic = topicFor(params.topic);
	if (!topic) error(404, 'No such topic');
	return { topic };
}
