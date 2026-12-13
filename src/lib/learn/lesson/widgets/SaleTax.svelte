<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';
	import { play } from '#lib/feedback/sound.js';

	let { value = $bindable({}), locked = false, basis = 250000, choose = false } = $props();

	value.price ??= 450000;
	value.depreciation ??= 60000;
	value.mode ??= 'sell';

	const inherit = $derived(value.mode === 'inherit');
	const gainTax = $derived(inherit ? 0 : Math.max(0, value.price - basis) * 0.15);
	const recapture = $derived(inherit ? 0 : value.depreciation * 0.25);
	const tax = $derived(gainTax + recapture);
	const SCALE = 140 / 800000;

	$effect(() => {
		value.tax = tax;
	});

	function pick(mode) {
		if (locked) return;
		value.mode = mode;
		play('pick');
	}
</script>

<Scene
	label="What taxes take from a sale, compared with heirs who inherit it."
	stats={[
		{ label: 'Capital gains (15%)', value: money(gainTax) },
		{ label: 'Recapture (25%)', value: money(recapture) },
		{ label: 'Total tax', value: money(tax), tone: tax === 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 170">
		<line x1="16" x2="304" y1="150" y2="150" class="axis" />
		<rect
			x="50"
			y={150 - value.price * SCALE}
			width="70"
			height={value.price * SCALE}
			rx="4"
			class="bar price"
		/>
		<text x="85" y="166" text-anchor="middle" class="tag" font-size="11">Sale price</text>
		<rect
			x="200"
			y={150 - (value.price - tax) * SCALE}
			width="70"
			height={(value.price - tax) * SCALE}
			rx="4"
			class="bar keep"
		/>
		<rect
			x="200"
			y={150 - value.price * SCALE}
			width="70"
			height={tax * SCALE}
			rx="4"
			class="bar tax"
		/>
		<text x="235" y="166" text-anchor="middle" class="tag" font-size="11"
			>{inherit ? 'Heirs keep' : 'After tax'}</text
		>
	</svg>

	{#snippet controls()}
		{#if choose}
			<div class="modes" role="group" aria-label="Sell or pass it on">
				<button
					type="button"
					class="mode"
					class:on={!inherit}
					disabled={locked}
					onclick={() => pick('sell')}
				>
					Sell it
				</button>
				<button
					type="button"
					class="mode"
					class:on={inherit}
					disabled={locked}
					onclick={() => pick('inherit')}
				>
					Heirs inherit it
				</button>
			</div>
		{/if}
		{#if !locked}
			<Knob
				label="Value today"
				bind:value={value.price}
				min={250000}
				max={800000}
				step={10000}
				format={money}
			/>
			<Knob
				label="Depreciation taken"
				bind:value={value.depreciation}
				min={0}
				max={120000}
				step={5000}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.bar {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.price {
		fill: var(--rt-ink-2);
	}
	.keep {
		fill: var(--rt-up);
	}
	.tax {
		fill: var(--rt-gold-3);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.modes {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.mode {
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 700;
		cursor: pointer;
		transition:
			border-color var(--rt-motion) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.mode.on {
		border-color: var(--rt-blue);
		color: var(--rt-blue-text);
	}
	.mode:active:not(:disabled) {
		scale: 0.96;
	}
	.mode:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
