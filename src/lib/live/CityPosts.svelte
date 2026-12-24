<script>
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { snippet } from './live.js';

	const LINE_LENGTH = 240;

	let { place = '', posts = [], marketHref = '', onclose } = $props();
</script>

<Sheet open label="Posts from {place}" {onclose}>
	<div class="city-posts">
		<SheetHeader title="Posts from {place}" {onclose} />
		<div>
			{#each posts as post (post.id)}
				<svelte:element
					this={post.mock ? 'div' : 'a'}
					class="city-posts__post"
					href={post.mock ? undefined : `/forums/${post.id}`}
				>
					<ActivityRow
						avatarSrc={post.avatarSrc}
						handle={post.mine ? 'You' : post.handle}
						time={relativeTime(post.createdAt)}
						text={snippet(post.body, LINE_LENGTH)}
					/>
				</svelte:element>
			{/each}
		</div>
		<Button variant="outline" href={marketHref}>Open the {place} market</Button>
	</div>
</Sheet>

<style>
	.city-posts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
	}
	.city-posts__post {
		display: block;
		color: inherit;
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	.city-posts__post :global(.rt-activity p) {
		margin: 0;
	}
	a.city-posts__post:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
