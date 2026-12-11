<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, ltv = 75 } = $props();

	value.price ??= 150000;
	value.rehab ??= 40000;
	value.arv ??= 230000;

	const allIn = $derived(value.price + value.rehab);
	const loan = $derived(value.arv * (ltv / 100));
	const leftIn = $derived(allIn - loan);
	const SCALE = 140 / 320000;

	$effect(() => {
		value.leftIn = leftIn;
	});
</script>

<Scene
	label="What you spent next to the new loan. The gap is the cash left in the deal."
	stats={[
		{ label: 'All in', value: money(allIn) },
		{ label: `New loan (${ltv}% of value)`, value: money(loan) },
		{
			label: leftIn > 0 ? 'Cash left in' : 'Cash back out',
			value: money(Math.abs(leftIn)),
			tone: leftIn <= 0 ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 200">
		<line x1="16" x2="304" y1="176" y2="176" class="axis" />
		<rect
			x="40"
			y="36"
			width="64"
			height="140"
			class="bar price"
			style:scale="1 {(value.price * SCALE) / 140}"
		/>
		<rect
			x="40"
			y="36"
			width="64"
			height="140"
			class="bar rehab"
			style:scale="1 {(value.rehab * SCALE) / 140}"
			style:translate="0 {-value.price * SCALE}px"
		/>
		<text x="72" y="192" text-anchor="middle" class="tag" font-size="11">Spent</text>
		<rect
			x="128"
			y="36"
			width="64"
			height="140"
			class="bar arv"
			style:scale="1 {(value.arv * SCALE) / 140}"
		/>
		<text x="160" y="192" text-anchor="middle" class="tag" font-size="11">Worth now</text>
		<rect
			x="216"
			y="36"
			width="64"
			height="140"
			class="bar loan"
			style:scale="1 {(loan * SCALE) / 140}"
		/>
		<text x="248" y="192" text-anchor="middle" class="tag" font-size="11">New loan</text>
		<line x1="40" x2="280" y1={176 - allIn * SCALE} y2={176 - allIn * SCALE} class="guide" />
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Purchase price"
				bind:value={value.price}
				min={60000}
				max={250000}
				step={5000}
				format={money}
			/>
			<Knob label="Rehab" bind:value={value.rehab} min={0} max={80000} step={2500} format={money} />
			<Knob
				label="After repair value"
				bind:value={value.arv}
				min={100000}
				max={320000}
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
		transform-box: fill-box;
		transform-origin: bottom;
		transition:
			scale var(--rt-motion-slow) var(--rt-motion-ease),
			translate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.price {
		fill: var(--rt-ink);
	}
	.rehab {
		fill: var(--rt-gold-3);
	}
	.arv {
		fill: var(--rt-up);
	}
	.loan {
		fill: var(--rt-blue);
	}
	.guide {
		stroke: var(--rt-ink-2);
		stroke-dasharray: 4 3;
		stroke-width: 1.5;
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
