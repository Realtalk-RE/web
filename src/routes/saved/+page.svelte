<script>
	/**
	 * Saved: stories, episodes and Behind the Shine issues bookmarked in the home Feed (Master
	 * Spec, October 24). Kept in this browser until the server keeps them on the account
	 * (docs/server-todo.md §14).
	 */
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { saved, loadSaved, removeSaved } from '#lib/home/saved.svelte.js';

	let ready = $state(false);
	$effect(() => {
		loadSaved();
		ready = true;
	});

	const savedOn = (at) =>
		`Saved ${new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
</script>

<Seo title="Saved" noindex />

<PageSheet title="Saved" intro="Stories and episodes you bookmarked in the Feed.">
	{#if ready && !saved.items.length}
		<EmptyState
			icon="bookmark"
			title="Nothing saved yet"
			note="Tap the bookmark on a story or episode in the Feed to keep it here."
		>
			{#snippet action()}
				<Button variant="outline" size="compact" href="/">Go to the Feed</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<ul class="saved">
			{#each saved.items as item (item.id)}
				<li class="saved__item">
					<StoryRow
						href={item.href}
						kicker={item.kicker}
						title={item.title}
						meta={savedOn(item.savedAt)}
						image={item.image}
						imageAlt=""
					/>
					<div class="saved__remove">
						<Button variant="link" size="small" onclick={() => removeSaved(item.id)}
							>Remove “{item.title}”</Button
						>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</PageSheet>

<style>
	.saved {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.saved__remove {
		padding: 0.5rem 0 0.75rem;
		border-bottom: 1px solid var(--rt-line);
	}
</style>
