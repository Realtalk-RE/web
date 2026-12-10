import { error } from '@sveltejs/kit';
import { subjectFor } from '#lib/learn/library.js';

export function load({ params }) {
	const subject = subjectFor(params.subject);
	if (!subject) error(404, 'We don’t have a page on that yet');
	return { subjectId: subject.id };
}
