<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.nominal ??= 5;
	value.inflation ??= 3;

	const real = $derived(Math.round((value.nominal - value.inflation) * 10) / 10);
	const UNIT = 26;
	const ZERO = 160;

	$effect(() => {
		value.real = real;
	});
</script>

<Scene
	label="Nominal GDP growth with inflation taken out leaves real growth."
	stats={[
		{ label: 'Nominal growth', value: `${value.nominal}%` },
		{ label: 'Inflation', value: `${value.inflation}%` },
		{
			label: 'Real growth',
			value: `${real}%`,
			tone: real > 0 ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 150">
		<line x1={ZERO} x2={ZERO} y1="16" y2="134" class="axis" />
		<text x={ZERO} y="146" text-anchor="middle" class="tag" font-size="10">0%</text>
		<text x="16" y="38" class="tag" font-size="11">Nominal</text>
		<rect
			x={ZERO}
			y="26"
			width={Math.abs(value.nominal) * UNIT}
			height="20"
			rx="4"
			class="bar nominal"
		/>
		<text x="16" y="72" class="tag" font-size="11">Inflation</text>
		<rect x={ZERO} y="60" width={value.inflation * UNIT} height="20" rx="4" class="bar infl" />
		<text x="16" y="106" class="tag" font-size="11">Real</text>
		<rect
			x={real >= 0 ? ZERO : ZERO + real * UNIT}
			y="94"
			width={Math.abs(real) * UNIT}
			height="20"
			rx="4"
			class="bar"
			class:up={real > 0}
			class:down={real < 0}
		/>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Nominal GDP growth"
				bind:value={value.nominal}
				min={0}
				max={5}
				step={0.5}
				format={(v) => `${v}%`}
			/>
			<Knob
				label="Inflation"
				bind:value={value.inflation}
				min={0}
				max={5}
				step={0.5}
				format={(v) => `${v}%`}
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
			width var(--rt-motion-slow) var(--rt-motion-ease),
			x var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.nominal {
		fill: var(--rt-ink-2);
	}
	.infl {
		fill: var(--rt-gold-3);
	}
	.up {
		fill: var(--rt-up);
	}
	.down {
		fill: var(--rt-gold-5);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
