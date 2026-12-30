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
	const YES = ['yes', 'buy', 'buy it'];
	const NO = ['no', 'pass', 'pass on it'];
	const toneOf = (o) => {
		const word = o.label.trim().toLowerCase();
		return YES.includes(word) ? 'yes' : NO.includes(word) ? 'no' : 'plain';
	};
	const share = (o) => (total ? Math.round(((o.votes || 0) / total) * 100) : 0);
	const voteWord = $derived(total === 1 ? 'vote' : 'votes');
</script>

<div class="rt-post-poll" role="group" aria-label="Poll">
	{#each options as option (option.id)}
		{@const tone = toneOf(option)}
		<button
			type="button"
			class="rt-post-poll__option rt-post-poll__option--{tone}"
			aria-pressed={showResults ? option.id === myVote : undefined}
			disabled={closed}
			onclick={() => option.id !== myVote && onvote?.(option.id)}
		>
			{#if tone !== 'plain'}
				<span class="rt-post-poll__icon">
					<Icon name={tone === 'yes' ? 'thumbs-up' : 'thumbs-down'} size={18} />
				</span>
			{/if}
			<span class="rt-post-poll__main">
				<span class="rt-post-poll__label">
					{option.label}
					{#if option.id === myVote}<Icon name="check" size={16} stroke={2.5} />{/if}
				</span>
				{#if showResults}
					<span class="rt-post-poll__track">
						<span class="rt-post-poll__fill" style:width="{Math.max(share(option), 2)}%"></span>
					</span>
				{/if}
			</span>
			{#if showResults}<span class="rt-post-poll__share">{share(option)}%</span>{/if}
		</button>
	{/each}

	<p class="rt-post-poll__meta">
		{total.toLocaleString('en-US')}
		{voteWord}{#if closed}{' · Final results'}{:else if endsLabel}{' · '}{endsLabel}{/if}
		{#if myVote && !closed && onunvote}
			· <button type="button" class="rt-post-poll__undo" onclick={() => onunvote()}>Undo vote</button>
		{/if}
	</p>
</div>

<style>
	.rt-post-poll {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-post-poll__option {
		--rt-poll-tone: var(--rt-blue);
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		min-height: 2.5rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-post-poll__option--yes {
		--rt-poll-tone: var(--rt-vote-buy);
	}
	.rt-post-poll__option--no {
		--rt-poll-tone: var(--rt-vote-pass);
	}
	.rt-post-poll__option:disabled {
		cursor: default;
	}
	.rt-post-poll__icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--rt-radius-button);
		background: color-mix(in srgb, var(--rt-poll-tone) 12%, transparent);
		color: var(--rt-poll-tone);
	}
	.rt-post-poll__main {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.rt-post-poll__label {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.rt-post-poll__option:hover:not(:disabled) .rt-post-poll__icon {
			background: color-mix(in srgb, var(--rt-poll-tone) 20%, transparent);
		}
	}
	.rt-post-poll__track {
		display: block;
		height: 3px;
	}
	.rt-post-poll__fill {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-poll-tone);
		transition: width var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.rt-post-poll__share {
		display: grid;
		flex: none;
		place-items: center;
		min-width: 3.75rem;
		height: 2.25rem;
		border-radius: var(--rt-radius-button);
		background: var(--rt-poll-tone);
		border-bottom: 2px solid color-mix(in srgb, black 18%, var(--rt-poll-tone));
		box-sizing: border-box;
		color: var(--rt-on-cta);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-weight: 600;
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
