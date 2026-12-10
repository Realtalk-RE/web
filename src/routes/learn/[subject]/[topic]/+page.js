import { error } from '@sveltejs/kit';
import { subjectFor, topicIn } from '#lib/learn/library.js';

export function load({ params }) {
	const subject = subjectFor(params.subject);
	const topic = topicIn(subject, params.topic);
	if (!topic) error(404, 'We don’t have a page on that yet');
	return { subjectId: subject.id, topicId: topic.id };
}
