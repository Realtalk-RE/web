<script>
	let { rows = [] } = $props();
</script>

<dl class="rt-calc-rows">
	{#each rows as row (row.name)}
		<div class="rt-calc-rows__row">
			<dt>{row.name}</dt>
			<dd>{row.amount}</dd>
		</div>
	{/each}
</dl>

<style>
	.rt-calc-rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin: 0;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-calc-rows__row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-calc-rows dt {
		color: var(--rt-ink-2);
	}
	.rt-calc-rows dd {
		margin: 0;
		color: var(--rt-ink);
		font-weight: 600;
		text-align: right;
	}
</style>
