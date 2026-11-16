<script>
	/**
	 * RealTalk CalcBars — canvas N3b, a calculator result shared in a reply ("Cash flow · duplex,
	 * Tempe +$123/mo"). A Squircle 24 box with a Line edge: the title and the result (Up green
	 * when positive, rule 02), then one 36px Wash bar per line item, filled to its share of the
	 * first row — the lead row in a Blue wash with Blue Text 600, the costs in a faint Ink wash —
	 * and a Meta note with its date (rule 03).
	 *
	 * rows: [{ label, amount, display? }] — the first row is the lead (e.g. Rent).
	 */
	let { title = '', result = '', up = true, rows = [], note = '' } = $props();

	const total = $derived(rows[0]?.amount || 1);
</script>

<div class="rt-calc-bars">
	<div class="rt-calc-bars__head">
		<b>{title}</b>
		<b class="rt-calc-bars__result" class:rt-calc-bars__result--up={up}>{result}</b>
	</div>
	{#each rows as row, i (row.label)}
		<div class="rt-calc-bars__row" class:rt-calc-bars__row--lead={i === 0}>
			<span class="rt-calc-bars__fill" style:width="{((row.amount / total) * 100).toFixed(1)}%"
			></span>
			<span class="rt-calc-bars__label">{row.label}</span>
			<span class="rt-calc-bars__value"
				>{row.display ?? `$${row.amount.toLocaleString('en-US')}`}</span
			>
		</div>
	{/each}
	{#if note}<span class="rt-calc-bars__note">{note}</span>{/if}
</div>

<style>
	.rt-calc-bars {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}

	.rt-calc-bars__head {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	.rt-calc-bars b {
		font-weight: 600;
	}

	.rt-calc-bars__result--up {
		color: var(--rt-up);
	}

	.rt-calc-bars__row {
		position: relative;
		display: flex;
		align-items: center;
		height: 2.25rem;
		padding: 0 1rem;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-calc-bars__fill {
		position: absolute;
		left: 0;
		top: 0;
		bottom: 0;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
	}

	.rt-calc-bars__row--lead {
		color: var(--rt-blue-text);
		font-weight: 600;
	}

	.rt-calc-bars__row--lead .rt-calc-bars__fill {
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--rt-blue) 16%, transparent),
			color-mix(in srgb, var(--rt-blue) 6%, transparent)
		);
	}

	.rt-calc-bars__label,
	.rt-calc-bars__value {
		position: relative;
	}

	.rt-calc-bars__value {
		margin-left: auto;
		font-weight: 600;
	}

	.rt-calc-bars__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
