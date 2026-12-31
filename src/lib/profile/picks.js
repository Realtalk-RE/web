import { SITE_NEWS } from '#lib/home/feedChapters.js';
import { wordsFor } from './about.js';

const PER_KIND = { article: 2, post: 2, blog: 2, feature: 1 };
const TITLE_LIMIT = 90;

const time = (value) => new Date(value ?? 0).getTime() || 0;

function shorten(text) {
	const line = String(text ?? '')
		.replace(/\s+/g, ' ')
		.trim();
	if (line.length <= TITLE_LIMIT) return line;
	return `${line.slice(0, TITLE_LIMIT).replace(/\s+\S*$/, '')}…`;
}

function best(items, words, count) {
	return items
		.map((item) => ({ item, score: words.filter((word) => word.test(item.search)).length }))
		.sort((a, b) => b.score - a.score || b.item.at - a.item.at)
		.slice(0, count)
		.map(({ item }) => item);
}

export function picksFor({ about, handle = '', articles = [], posts = [], guides = [] }) {
	const words = wordsFor(about);
	const kinds = {
		article: best(
			articles.map((article) => ({
				id: `article:${article.id}`,
				icon: 'today',
				label: 'News',
				title: shorten(article.headline),
				href: article.href,
				search: `${article.headline} ${article.dek ?? ''}`,
				at: time(article.date)
			})),
			words,
			PER_KIND.article
		),
		post: best(
			posts
				.filter((post) => post.handle !== handle && !post.parentId && !post.articleId && post.body)
				.map((post) => ({
					id: `post:${post.id}`,
					icon: 'chat',
					label: `Forum post by @${post.handle}`,
					title: shorten(post.body),
					href: `/forums/${post.id}`,
					search: post.body,
					at: time(post.createdAt)
				})),
			words,
			PER_KIND.post
		),
		blog: best(
			guides.map((guide) => ({
				id: `blog:${guide.id}`,
				icon: 'book',
				label: 'Blog',
				title: shorten(guide.title),
				href: `/podcasts/${guide.id}`,
				search: `${guide.title} ${guide.dek ?? ''}`,
				at: time(guide.publishedAt)
			})),
			words,
			PER_KIND.blog
		),
		feature: best(
			SITE_NEWS.map((item, i) => ({
				id: `feature:${item.href}`,
				icon: 'star',
				label: 'New on RealTalk',
				title: item.title,
				href: item.href,
				search: `${item.title} ${item.note}`,
				at: -i
			})),
			words,
			PER_KIND.feature
		)
	};
	const rounds = Math.max(...Object.values(PER_KIND));
	return Array.from({ length: rounds }, (_, i) => Object.values(kinds).map((items) => items[i]))
		.flat()
		.filter(Boolean);
}
