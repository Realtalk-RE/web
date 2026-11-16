<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk FigureList — canvas N3b "The numbers". A story's key figures, one per row split by
	 * Line: the label in Ink 2 at the left, the value in 600 at the right — Up green with a rising
	 * arrow when `up` (rule 02), otherwise Ink.
	 *
	 * figures: [{ label, value, up? }]
	 */
	let { figures = [] } = $props();
</script>

<dl class="rt-figure-list">
	{#each figures as f (f.label)}
		<div class="rt-figure-list__row">
			<dt>{f.label}</dt>
			<dd class:rt-figure-list__up={f.up}>
				{#if f.up}<Icon name="trend-up" size={14} stroke={2.5} />{/if}{f.value}
			</dd>
		</div>
	{/each}
</dl>

<style>
	.rt-figure-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-figure-list__row {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-figure-list__row:last-child {
		padding-bottom: 0;
		border-bottom: 0;
	}

	dt {
		color: var(--rt-ink-2);
	}

	dd {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		margin: 0;
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-figure-list__up {
		color: var(--rt-up);
	}
</style>
