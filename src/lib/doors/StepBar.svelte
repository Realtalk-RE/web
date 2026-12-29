<script>
	import Button from '#lib/components/Button/Button.svelte';

	let { names, at, reach = at, onpick } = $props();

	const SHOW_NAMES = 5;
</script>

<ol class="steps" aria-label="Steps">
	{#each names as name, i (i)}
		<li class:steps__done={i <= reach}>
			<Button
				variant="ghost"
				size="small"
				disabled={i > reach}
				aria-label="Step {i + 1} of {names.length}, {name}"
				aria-current={i === at ? 'step' : undefined}
				onclick={() => onpick(i)}
			>
				{#if names.length <= SHOW_NAMES}<span class:steps__here={i === at}>{name}</span>{/if}
			</Button>
		</li>
	{/each}
</ol>

<style>
	.steps {
		display: flex;
		flex: 1 1 100%;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		flex: 1 1 0;
		min-width: 0;
		border-top: 4px solid var(--rt-line);
	}
	.steps__done {
		border-color: var(--rt-blue);
	}
	li :global(.rt-button) {
		justify-content: flex-start;
		width: 100%;
		padding: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-regular);
		color: var(--rt-ink-2);
	}
	span {
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.steps__here {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	@media (max-width: 767px) {
		span {
			display: none;
		}
	}
</style>
