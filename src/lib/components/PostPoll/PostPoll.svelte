<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		options = [],
		myVote = '',
		closed = false,
		endsLabel = '',
		onvote,
		onunvote
	} = $props();

	const total = $derived(options.reduce((sum, o) => sum + (o.votes || 0), 0));
	const leader = $derived(
		options.reduce((best, o) => ((o.votes || 0) > (best?.votes || 0) ? o : best), null)?.id
	);
	const showResults = $derived(closed || !!myVote);
	const share = (o) => (total ? Math.round(((o.votes || 0) / total) * 100) : 0);
	const voteWord = $derived(total === 1 ? 'vote' : 'votes');
</script>

<div class="rt-post-poll" role="group" aria-label="Poll">
	{#each options as option (option.id)}
		{#if showResults}
			<button
				type="button"
				class="rt-post-poll__result"
				class:rt-post-poll__result--lead={option.id === leader && total > 0}
				aria-pressed={option.id === myVote}
				disabled={closed}
				onclick={() => option.id !== myVote && onvote?.(option.id)}
			>
				<span class="rt-post-poll__fill" style:width="{Math.max(share(option), 2)}%"></span>
				<span class="rt-post-poll__label">
					{option.label}
					{#if option.id === myVote}<Icon name="check" size={16} stroke={2.5} />{/if}
				</span>
				<span class="rt-post-poll__share">{share(option)}%</span>
			</button>
		{:else}
			<button type="button" class="rt-post-poll__option" onclick={() => onvote?.(option.id)}>
				{option.label}
			</button>
		{/if}
	{/each}

	<p class="rt-post-poll__meta">
		{total.toLocaleString('en-US')}
		{voteWord} · {closed ? 'Final results' : endsLabel}
		{#if myVote && !closed && onunvote}
			· <button type="button" class="rt-post-poll__undo" onclick={() => onunvote()}>Undo vote</button>
		{/if}
	</p>
</div>

<style>
	.rt-post-poll {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-post-poll__option,
	.rt-post-poll__result {
		position: relative;
		display: flex;
		align-items: center;
		height: 2.75rem;
		padding: 0 1rem;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		font: inherit;
		color: inherit;
		cursor: pointer;
	}
	.rt-post-poll__option {
		justify-content: center;
		border: 1px solid var(--rt-line);
		background: var(--rt-paper);
		font-weight: 600;
	}
	@media (hover: hover) {
		.rt-post-poll__option:hover {
			background: var(--rt-wash);
		}
	}

	.rt-post-poll__result {
		justify-content: space-between;
		gap: 0.75rem;
		border: 0;
		background: var(--rt-wash);
		text-align: left;
	}
	.rt-post-poll__result:disabled {
		cursor: default;
	}
	.rt-post-poll__fill {
		position: absolute;
		inset: 0 auto 0 0;
		background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		transition: width var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.rt-post-poll__result--lead {
		color: var(--rt-blue-text);
		font-weight: 600;
	}
	.rt-post-poll__result--lead .rt-post-poll__fill {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
	}
	.rt-post-poll__label,
	.rt-post-poll__share {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rt-post-poll__share {
		font-variant-numeric: tabular-nums;
	}

	.rt-post-poll__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-post-poll__undo {
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-blue-text);
		font: inherit;
		cursor: pointer;
	}

	.rt-post-poll__option:focus-visible,
	.rt-post-poll__result:focus-visible,
	.rt-post-poll__undo:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-post-poll__fill {
			transition: none;
		}
	}
</style>
