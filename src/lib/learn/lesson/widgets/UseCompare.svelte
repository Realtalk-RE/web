<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, rent = 2000 } = $props();

	value.nightly ??= 150;
	value.occupancy ??= 50;

	const nights = $derived(Math.round(30 * (value.occupancy / 100)));
	const revenue = $derived(value.nightly * nights);
	const str = $derived(revenue * 0.65 - 400);
	const ltr = $derived(rent * 0.92);
	const lead = $derived(str - ltr);
	const SCALE = 120 / 4000;

	$effect(() => {
		value.lead = lead;
	});
</script>

<Scene
	label="A month as a long-term rental next to the same home rented by the night."
	stats={[
		{ label: 'Long-term, after costs', value: money(ltr) },
		{ label: 'Short-term, after costs', value: money(str) },
		{ label: 'Short-term lead', value: money(lead), tone: lead > 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 170">
		{#each Array.from({ length: 30 }, (_, i) => i) as d (d)}
			<rect
				x={16 + (d % 15) * 19}
				y={8 + Math.floor(d / 15) * 14}
				width="15"
				height="10"
				rx="2"
				class="night"
				class:on={d < nights}
			/>
		{/each}
		<line x1="16" x2="304" y1="150" y2="150" class="axis" />
		<rect x="60" y={150 - ltr * SCALE} width="70" height={ltr * SCALE} rx="4" class="bar ltr" />
		<text x="95" y="166" text-anchor="middle" class="tag" font-size="11">Long-term</text>
		<rect
			x="190"
			y={150 - Math.max(0, str) * SCALE}
			width="70"
			height={Math.max(0, str) * SCALE}
			rx="4"
			class="bar str"
		/>
		<text x="225" y="166" text-anchor="middle" class="tag" font-size="11">Short-term</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Nightly rate"
				bind:value={value.nightly}
				min={80}
				max={300}
				step={10}
				format={money}
			/>
			<Knob
				label="Nights booked"
				bind:value={value.occupancy}
				min={30}
				max={90}
				step={5}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.night {
		fill: var(--rt-line);
		transition: fill var(--rt-motion) ease;
	}
	.night.on {
		fill: var(--rt-gold-2);
	}
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.bar {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.ltr {
		fill: var(--rt-ink-2);
	}
	.str {
		fill: var(--rt-blue);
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
