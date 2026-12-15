<script>
	/**
	 * RealTalk CompareRow — a dual-bar stat row in the map Compare panel: "This city" (ink
	 * bar) vs "Compare with" (blue bar), each with its own value label. Lives alongside
	 * MapComparison and MapTools.
	 *
	 * layout: 'stacked' (default — both values on one line, two bars under them) | 'split'
	 *         (artboard 07's Map tools: label centered, "this" right-aligned over an Ink bar
	 *         growing left, "other" left-aligned over a Map-ramp blue bar growing right).
	 *         'split' is web only for now.
	 */
	let {
		label = '',
		thisValue = '',
		otherValue = '',
		thisPercent = 0,
		otherPercent = 0,
		layout = 'stacked'
	} = $props();

	// A sliver of bar even at zero, so both sides always read as a bar.
	const atLeast = (v) => Math.max(4, Math.min(100, v || 0));
</script>

{#if layout === 'split'}
	<div class="rt-compare-row rt-compare-row--split">
		<p class="rt-compare-row__label">{label}</p>
		<div class="rt-compare-row__sides">
			<div class="rt-compare-row__side rt-compare-row__side--this">
				<b>{thisValue}</b>
				<span
					class="rt-compare-row__pill rt-compare-row__fill--this"
					style:width="{atLeast(thisPercent)}%"
				></span>
			</div>
			<div class="rt-compare-row__side">
				<b>{otherValue}</b>
				<span
					class="rt-compare-row__pill rt-compare-row__fill--split-other"
					style:width="{atLeast(otherPercent)}%"
				></span>
			</div>
		</div>
	</div>
{:else}
	<div class="rt-compare-row">
		<p class="rt-compare-row__label">{label}</p>
		<div class="rt-compare-row__values">
			<span>{thisValue}</span>
			<span>{otherValue}</span>
		</div>
		<div class="rt-compare-row__bar">
			<span class="rt-compare-row__fill rt-compare-row__fill--this" style:width="{thisPercent}%"
			></span>
		</div>
		<div class="rt-compare-row__bar">
			<span class="rt-compare-row__fill rt-compare-row__fill--other" style:width="{otherPercent}%"
			></span>
		</div>
	</div>
{/if}

<style>
	.rt-compare-row {
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-compare-row__label {
		margin: 0 0 var(--rt-space-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-compare-row__values {
		display: flex;
		justify-content: space-between;
		margin-bottom: var(--rt-space-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-compare-row__bar {
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		margin-bottom: 0.25rem;
		overflow: hidden;
	}
	.rt-compare-row__bar:last-child {
		margin-bottom: 0;
	}

	.rt-compare-row__fill {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
	}
	.rt-compare-row__fill--this {
		background: var(--rt-ink);
	}
	.rt-compare-row__fill--other {
		background: var(--rt-blue);
	}

	/* Split — artboard 07's Map tools row. */
	.rt-compare-row--split {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.rt-compare-row--split .rt-compare-row__label {
		margin: 0;
		text-align: center;
		line-height: var(--rt-meta-line);
	}
	.rt-compare-row__sides {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		align-items: center;
	}
	.rt-compare-row__side {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		min-width: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-compare-row__side--this {
		align-items: flex-end;
	}
	.rt-compare-row__side b {
		font-weight: 600;
	}
	.rt-compare-row__pill {
		display: block;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
	}
	/* The "Compare with" side: the Map ramp's 4th stop, the canvas's compare blue. */
	.rt-compare-row__fill--split-other {
		background: var(--rt-map-ramp-4);
	}
</style>
