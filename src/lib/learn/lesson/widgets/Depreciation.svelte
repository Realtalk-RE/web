<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, years = 27.5 } = $props();

	value.price ??= 400000;
	value.land ??= 25;

	const building = $derived(value.price * (1 - value.land / 100));
	const yearly = $derived(building / years);
	const SLICES = 28;

	$effect(() => {
		value.yearly = yearly;
	});
</script>

<Scene
	label="The price split into land, which never depreciates, and the building, sliced into {years} yearly deductions."
	stats={[
		{ label: 'Land (no deduction)', value: money(value.price - building) },
		{ label: 'Building', value: money(building) },
		{ label: 'Deduction each year', value: money(yearly), tone: 'up' }
	]}
>
	<svg viewBox="0 0 320 170">
		<rect x="16" y="120" width="288" height="26" rx="6" class="land" />
		<text x="24" y="138" class="in" font-size="11">Land: {value.land}%</text>
		<g class="building" style:scale="1 {1 - value.land / 100}">
			{#each Array.from({ length: SLICES }, (_, i) => i) as i (i)}
				<rect
					x={16 + i * (288 / SLICES)}
					y="20"
					width={288 / SLICES - 2}
					height="96"
					rx="2"
					class="slice"
					class:first={i === 0}
					style:animation-delay="{i * 25}ms"
				/>
			{/each}
		</g>
		<text x="160" y="164" text-anchor="middle" class="tag" font-size="11">
			Each slice is one year you deduct, for {years} years
		</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Purchase price"
				bind:value={value.price}
				min={100000}
				max={1000000}
				step={10000}
				format={money}
			/>
			<Knob
				label="Share that is land"
				bind:value={value.land}
				min={10}
				max={50}
				step={1}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.land {
		fill: var(--rt-gold-3);
	}
	.building {
		transform-box: view-box;
		transform-origin: 0 116px;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.slice {
		fill: var(--rt-blue);
		opacity: 0.85;
	}
	.slice.first {
		fill: var(--rt-up);
		opacity: 1;
	}
	.in {
		fill: var(--rt-gold-5);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.slice {
			animation: rise var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 20px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.building {
			transition: none;
		}
	}
</style>
