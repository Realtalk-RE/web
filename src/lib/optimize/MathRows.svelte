<script>
	let { rows, note = '' } = $props();
</script>

{#if rows.length}<details>
		<summary>See the math</summary>
		<dl>
			{#each rows as [label, value], i (i)}
				<div class:math__last={i === rows.length - 1}>
					<dt>{label}</dt>
					<dd>{value}</dd>
				</div>
			{/each}
		</dl>
		{#if note}<p>{note}</p>{/if}
	</details>{/if}

<style>
	summary {
		padding: var(--rt-space-2) 0;
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		cursor: pointer;
	}
	dl,
	dd,
	p {
		margin: 0;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		border-top: 1px solid var(--rt-line);
	}
	dt,
	p {
		color: var(--rt-ink-2);
	}
	dd {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.math__last dt,
	.math__last dd {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	p {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
