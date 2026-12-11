<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.tenYear ??= 4.2;
	value.spread ??= 2.6;

	const mortgage = $derived(Math.round((value.tenYear + value.spread) * 10) / 10);
	const SCALE = 16;
	const BASE = 150;

	$effect(() => {
		value.mortgage = mortgage;
	});
</script>

<Scene
	label="A mortgage rate built from the 10-year Treasury yield plus the lender's spread."
	stats={[
		{ label: '10-year Treasury', value: `${value.tenYear.toFixed(1)}%` },
		{ label: 'Spread', value: `${value.spread.toFixed(1)}%` },
		{ label: '30-year mortgage', value: `${mortgage.toFixed(1)}%` }
	]}
>
	<svg viewBox="0 0 320 180">
		<line x1="16" x2="304" y1={BASE} y2={BASE} class="axis" />
		<rect
			x="50"
			y={BASE - value.tenYear * SCALE}
			width="70"
			height={value.tenYear * SCALE}
			rx="6"
			class="block bond"
		/>
		<text x="85" y={BASE + 18} text-anchor="middle" class="tag" font-size="11">10-year</text>
		<text
			x="140"
			y={BASE - (value.tenYear * SCALE) / 2 + 5}
			text-anchor="middle"
			class="op"
			font-size="18">+</text
		>
		<rect
			x="160"
			y={BASE - value.spread * SCALE}
			width="40"
			height={value.spread * SCALE}
			rx="6"
			class="block spread"
		/>
		<text x="180" y={BASE + 18} text-anchor="middle" class="tag" font-size="11">Spread</text>
		<text
			x="220"
			y={BASE - (mortgage * SCALE) / 2 + 5}
			text-anchor="middle"
			class="op"
			font-size="18">=</text
		>
		<rect
			x="240"
			y={BASE - value.tenYear * SCALE}
			width="56"
			height={value.tenYear * SCALE}
			class="block bond"
		/>
		<rect
			x="240"
			y={BASE - mortgage * SCALE}
			width="56"
			height={value.spread * SCALE}
			class="block spread"
		/>
		<text x="268" y={BASE + 18} text-anchor="middle" class="tag" font-size="11">Mortgage</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="10-year Treasury yield"
				bind:value={value.tenYear}
				min={1}
				max={6}
				step={0.1}
				format={(v) => `${v.toFixed(1)}%`}
			/>
			<Knob
				label="Spread over the 10-year"
				bind:value={value.spread}
				min={1.4}
				max={3.2}
				step={0.1}
				format={(v) => `${v.toFixed(1)}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.block {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.bond {
		fill: var(--rt-ink-2);
	}
	.spread {
		fill: var(--rt-blue);
	}
	.op {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 700;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.block {
			transition: none;
		}
	}
</style>
