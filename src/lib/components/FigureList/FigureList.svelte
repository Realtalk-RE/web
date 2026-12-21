<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Icon from '../Icon/Icon.svelte';
	let { figures = [], loading = false } = $props();
</script>

<dl class="rt-figure-list">
	{#each figures as f (f.label)}
		<div class="rt-figure-list__row">
			<dt>{f.label}</dt>
			<dd class:rt-figure-list__up={f.up}>
				{#if loading}<Skeleton width="4.5rem" />{:else}{#if f.up}<Icon
							name="trend-up"
							size={14}
							stroke={2.5}
						/>{/if}{f.value}{/if}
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
