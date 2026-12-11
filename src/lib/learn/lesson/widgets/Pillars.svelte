<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, downPayment = 50000 } = $props();

	value.income ??= 70000;
	value.spending ??= 65000;

	const gap = $derived(value.income - value.spending);
	const years = $derived(gap > 0 ? Math.ceil((downPayment / gap) * 10) / 10 : Infinity);
	const h = (n) => Math.max(6, Math.min(110, n));
	const pillars = $derived([
		{ name: 'Defense', height: h((1 - value.spending / value.income) * 300), cls: 'd' },
		{ name: 'Offense', height: h((value.income / 200000) * 110), cls: 'o' },
		{ name: 'Investing', height: h((gap / 50000) * 110), cls: 'i' }
	]);
	const tilt = $derived((pillars[2].height - pillars[0].height) / 12);

	$effect(() => {
		value.gap = gap;
	});
</script>

<Scene
	label="Three pillars hold up wealth: spend less, earn more, invest the gap."
	stats={[
		{ label: 'Saved a year', value: money(Math.max(0, gap)), tone: gap > 0 ? 'up' : undefined },
		{
			label: `Years to ${money(downPayment)} down`,
			value: Number.isFinite(years) ? `${years}` : 'Never'
		}
	]}
>
	<svg viewBox="0 0 320 170">
		<line x1="40" x2="280" y1="150" y2="150" class="axis" />
		{#each pillars as p, i (p.name)}
			<rect
				x={62 + i * 74}
				y={150 - p.height}
				width="48"
				height={p.height}
				rx="4"
				class="pillar {p.cls}"
			/>
			<text x={86 + i * 74} y="166" text-anchor="middle" class="tag" font-size="11">{p.name}</text>
		{/each}
		<g class="roof" style:rotate="{Math.max(-8, Math.min(8, tilt))}deg">
			<path d="M 50,{30} L 160,6 L 270,30 Z" class="cap" />
		</g>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Income a year"
				bind:value={value.income}
				min={40000}
				max={200000}
				step={5000}
				format={money}
			/>
			<Knob
				label="Spending a year"
				bind:value={value.spending}
				min={30000}
				max={150000}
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
	.pillar {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.d {
		fill: var(--rt-ink-2);
	}
	.o {
		fill: var(--rt-blue);
	}
	.i {
		fill: var(--rt-up);
	}
	.roof {
		transform-box: fill-box;
		transform-origin: center;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.cap {
		fill: var(--rt-gold-3);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.pillar,
		.roof {
			transition: none;
		}
	}
</style>
