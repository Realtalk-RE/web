<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money, percent } from '../format.js';

	let { value = $bindable({}), locked = false } = $props();

	value.noi ??= 18000;
	value.price ??= 300000;

	const MAX_CAP = 12;
	const cap = $derived((value.noi / value.price) * 100);
	const sweep = $derived(Math.min(cap, MAX_CAP) / MAX_CAP);
	const needle = $derived(-90 + sweep * 180);

	$effect(() => {
		value.cap = cap;
	});
</script>

<Scene
	label="A gauge showing cap rate, which is yearly net operating income divided by price."
	stats={[
		{ label: 'NOI per year', value: money(value.noi) },
		{ label: 'Price', value: money(value.price) },
		{ label: 'Cap rate', value: percent(cap), tone: cap >= 6 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 180">
		<path d="M 70,150 A 90,90 0 0 1 250,150" class="track" pathLength="100" />
		<path
			d="M 70,150 A 90,90 0 0 1 250,150"
			class="arc"
			pathLength="100"
			style:stroke-dashoffset={100 - sweep * 100}
		/>
		<g class="needle" style:rotate="{needle}deg">
			<line x1="160" y1="150" x2="160" y2="78" />
		</g>
		<circle cx="160" cy="150" r="8" class="hub" />
		<text x="66" y="172" text-anchor="middle" class="tag" font-size="11">0%</text>
		<text x="254" y="172" text-anchor="end" class="tag" font-size="11">{MAX_CAP}%+</text>
		<text x="160" y="40" text-anchor="middle" class="big" font-size="26">{percent(cap)}</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Net operating income (yearly)"
				bind:value={value.noi}
				min={6000}
				max={40000}
				step={500}
				format={money}
			/>
			<Knob
				label="Price"
				bind:value={value.price}
				min={100000}
				max={600000}
				step={5000}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.track,
	.arc {
		fill: none;
		stroke-width: 16;
		stroke-linecap: round;
	}
	.track {
		stroke: var(--rt-line);
	}
	.arc {
		stroke: var(--rt-blue);
		stroke-dasharray: 100 100;
		transition: stroke-dashoffset var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.needle {
		transform-box: view-box;
		transform-origin: 160px 150px;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.needle line {
		stroke: var(--rt-ink);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.hub {
		fill: var(--rt-ink);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.big {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) {
		.arc,
		.needle {
			transition: none;
		}
	}
</style>
