<script>
	import Discussion from '#lib/forums/Discussion.svelte';
	import { listArticleReplies, replyToArticle } from '#lib/forums/api.js';

	let { article } = $props();
</script>

<Discussion
	threadKey={article.slug}
	href={article.href}
	list={(options) => listArticleReplies(article.slug, options)}
	publish={(body) => replyToArticle(article.slug, body)}
	placeholder="Add your take on this story"
	emptyTitle="Yours could be the first take"
	emptyText="Say what this means for you."
/>
