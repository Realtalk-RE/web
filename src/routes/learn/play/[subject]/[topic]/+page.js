import { error } from '@sveltejs/kit';
import { lessonFor } from '#lib/learn/lesson/build.js';

export function load({ params }) {
	const lesson = lessonFor(params.subject, params.topic);
	if (!lesson) error(404, 'We don’t have that lesson yet');
	return { subjectId: lesson.subjectId, topicId: lesson.topicId };
}
