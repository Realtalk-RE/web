<script>
	import { scale } from 'svelte/transition';
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, rent = 1800 } = $props();

	value.years ??= 0;
	value.every ??= 3;

	const rentals = $derived(Math.min(8, Math.floor(value.years / value.every)));
	const homes = $derived(Array.from({ length: rentals + 1 }, (_, i) => i));

	$effect(() => {
		value.rentals = rentals;
	});
</script>

<Scene
	label="Each move turns the home you lived in into a rental."
	stats={[
		{ label: 'Year', value: `${value.years}` },
		{ label: 'Rentals', value: `${rentals}`, tone: rentals > 0 ? 'up' : undefined },
		{ label: 'Rent coming in', value: `${money(rentals * rent)}/mo` }
	]}
>
	<svg viewBox="0 0 320 120">
		{#each homes as i (i)}
			{@const home = i === rentals}
			<g transform="translate({16 + (i % 9) * 34} 30)">
				<g in:scale={{ duration: 320, start: 0.2 }} class="house" class:home>
					<path d="M 2,20 L 15,6 L 28,20 Z" class="roof" />
					<rect x="5" y="20" width="20" height="20" class="wall" />
					{#if home}
						<circle cx="15" cy="27" r="4" class="person" />
					{:else}
						<rect x="11" y="27" width="8" height="13" class="door" />
					{/if}
				</g>
				<text x="15" y="56" text-anchor="middle" class="tag" font-size="9"
					>{home ? 'You' : 'Rent'}</text
				>
			</g>
		{/each}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob label="Years" bind:value={value.years} min={0} max={15} />
			<Knob
				label="Move every"
				bind:value={value.every}
				min={1}
				max={5}
				format={(v) => `${v} years`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.house {
		transform-box: fill-box;
		transform-origin: bottom;
	}
	.roof {
		fill: var(--rt-up);
	}
	.home .roof {
		fill: var(--rt-blue);
	}
	.wall {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 1.5;
	}
	.door {
		fill: var(--rt-ink-2);
	}
	.person {
		fill: var(--rt-blue);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
