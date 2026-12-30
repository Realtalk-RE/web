<script>
	let { title, note = '', fine = '', level = 3, actions, children } = $props();
</script>

<section class="next" aria-label={title}>
	<div class="next__top">
		<div class="next__words">
			<svelte:element this={`h${level}`}>{title}</svelte:element>
			{#if note}<p>{note}</p>{/if}
			{#if fine}<p class="next__fine">{fine}</p>{/if}
		</div>
		<div class="next__actions">{@render actions?.()}</div>
	</div>
	{@render children?.()}
</section>

<style>
	.next {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.next__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3) var(--rt-space-5);
	}
	.next__words {
		min-width: 0;
		max-width: var(--rt-width-read);
	}
	.next__words > :global(*) {
		margin: 0;
		font-size: inherit;
		line-height: inherit;
	}
	.next__words > :global(:first-child) {
		font-weight: var(--rt-weight-semibold);
	}
	.next__words p {
		color: var(--rt-ink-2);
	}
	.next__words .next__fine {
		padding-top: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.next__actions {
		--rt-body-size: var(--rt-paragraph-small-size);
		display: flex;
		flex: none;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	@media (max-width: 40rem) {
		.next__top {
			flex-direction: column;
			align-items: stretch;
		}
	}
</style>
