import { error } from '@sveltejs/kit';
import { topicFor } from '#lib/learn/construction.js';

export function load({ params }) {
	const topic = topicFor(params.topic);
	if (!topic) error(404, 'We don’t have a page on that yet');
	return { topicId: topic.id };
}
