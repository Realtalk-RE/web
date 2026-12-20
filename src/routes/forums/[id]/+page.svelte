<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import ThreadView from '#lib/forums/ThreadView.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
	import FeedbackDone from '#lib/vault/FeedbackDone.svelte';
	import { dealForPost } from '#lib/vault/deals.js';
	import { browser } from '$app/environment';

	const deal = $derived(browser ? dealForPost(page.params.id) : null);

	let title = $state('Thread');
	const home = () => goto(resolve('/'));
</script>

<main class="thread">
	<FeedColumn {title} framed>
		<a class="thread__back" href={resolve('/')}>Back to the feed</a>
		<ThreadView id={page.params.id} bind:title onback={home} />
		{#if deal}
			<div class="thread__deal">
				{#key deal.id}<FeedbackDone {deal} />{/key}
			</div>
		{/if}
		<div class="thread__related">
			<RelatedLinks links={relatedLinks({ kind: 'thread' })} />
		</div>
	</FeedColumn>
</main>

<style>
	.thread {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-5) 0 var(--rt-space-8);
		background: var(--rt-screen);
		font-family: var(--rt-font-family);
	}
	.thread :global(.rt-feed-column) {
		width: min(100%, 40rem);
	}
	.thread__deal {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.thread__related {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.thread__back {
		display: inline-block;
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
</style>
