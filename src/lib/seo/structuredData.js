import { SITE_NAME, SITE_ORIGIN, onSite } from './site.js';
import { threadTitle } from './thread.js';

const SCHEMA = 'https://schema.org';
const PAID_TEXT = '.story__sheet';

const publisher = {
	'@type': 'Organization',
	name: SITE_NAME,
	url: SITE_ORIGIN,
	logo: { '@type': 'ImageObject', url: onSite('/icon-512.png') }
};

export function isoDay(label) {
	const at = new Date(`${label} UTC`);
	return Number.isNaN(at.getTime()) ? undefined : at.toISOString().slice(0, 10);
}

export function articleData(article, { free }) {
	return {
		'@context': SCHEMA,
		'@type': 'NewsArticle',
		mainEntityOfPage: onSite(article.href),
		headline: article.headline,
		description: article.dek || undefined,
		image: article.image ? [article.image] : undefined,
		datePublished: isoDay(article.date),
		articleSection: article.topicLabel || undefined,
		author: { '@type': 'Organization', name: article.author, url: onSite('/staff') },
		publisher,
		isBasedOn: article.sourcesHref || undefined,
		isAccessibleForFree: free,
		hasPart: free
			? undefined
			: { '@type': 'WebPageElement', isAccessibleForFree: false, cssSelector: PAID_TEXT }
	};
}

const person = (handle) => ({
	'@type': 'Person',
	name: handle,
	url: onSite(`/profile/${encodeURIComponent(handle)}`)
});

const likes = (post) => ({
	'@type': 'InteractionCounter',
	interactionType: `${SCHEMA}/LikeAction`,
	userInteractionCount: post.likes
});

const comment = (reply) => ({
	'@type': 'Comment',
	url: onSite(`/forums/${reply.id}`),
	text: reply.body,
	datePublished: reply.createdAt,
	author: person(reply.handle),
	interactionStatistic: likes(reply)
});

export function threadData(post, replies) {
	const written = replies.filter((reply) => reply.body);
	return {
		'@context': SCHEMA,
		'@type': 'DiscussionForumPosting',
		mainEntityOfPage: onSite(`/forums/${post.id}`),
		url: onSite(`/forums/${post.id}`),
		headline: threadTitle(post),
		text: post.body,
		datePublished: post.createdAt,
		author: person(post.handle),
		publisher,
		commentCount: post.comments,
		interactionStatistic: likes(post),
		comment: written.length ? written.map(comment) : undefined
	};
}
