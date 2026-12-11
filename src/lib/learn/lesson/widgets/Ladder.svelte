<script module>
	const STEPS = [
		{ year: 1, kind: 'cottage', x: 42, h: 44, cf: 300, doors: 1, label: 'House hack' },
		{ year: 3, kind: 'house', x: 96, h: 56, cf: 450, doors: 1, label: 'Sneaky rental' },
		{ year: 5, kind: 'victorian', x: 150, h: 64, cf: 700, doors: 1, label: 'BRRRR' },
		{ year: 7, kind: 'apartment', x: 210, h: 86, cf: 2400, doors: 4, label: 'Fourplex' },
		{ year: 9, kind: 'modern', x: 272, h: 58, cf: 3900, doors: 4, label: '1031 trade' }
	];
	const SOLD_AT = { cottage: 9, house: 9 };

	export function phaseFor(year) {
		if (year === 0) return 'Foundation';
		if (year < 5) return 'Build';
		if (year < 9) return 'Grow';
		if (year < 10) return 'Reposition';
		return 'Protect';
	}
</script>

<script>
	import { fade } from 'svelte/transition';
	import IsoBuilding from '../iso/IsoBuilding.svelte';
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, goal = 0 } = $props();

	value.year ??= 0;

	const active = $derived(
		STEPS.filter((s) => s.year <= value.year && !(SOLD_AT[s.kind] <= value.year))
	);
	const cashFlow = $derived(active.reduce((sum, s) => sum + s.cf, 0));
	const doors = $derived(active.reduce((sum, s) => sum + s.doors, 0));
	const phase = $derived(phaseFor(value.year));

	$effect(() => {
		value.cashFlow = cashFlow;
		value.doors = doors;
		value.phase = phase;
	});
</script>

<Scene
	label="A portfolio that grows one property at a time. Slide the years and watch each phase add or trade buildings."
	stats={[
		{ label: 'Phase', value: phase },
		{ label: 'Doors', value: `${doors}` },
		{
			label: goal ? `Cash flow (goal ${money(goal)})` : 'Cash flow',
			value: `${money(cashFlow)}/mo`,
			tone: goal && cashFlow >= goal ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 180">
		<line x1="10" x2="310" y1="150" y2="150" class="ground" />
		{#if value.year >= 10}
			<path d="M 20 146 Q 160 -10 300 146" class="umbrella" in:fade={{ duration: 400 }} />
		{/if}
		{#each active as s (s.kind)}
			<g out:fade={{ duration: 260 }}>
				<IsoBuilding kind={s.kind} x={s.x} y={150} height={s.h} />
				<text x={s.x} y="166" font-size="8" text-anchor="middle" class="tag">{s.label}</text>
			</g>
		{/each}
		{#if active.length === 0}
			<text x="160" y="96" font-size="10" text-anchor="middle" class="tag"
				>Savings, income and credit first</text
			>
		{/if}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob label="Year" bind:value={value.year} min={0} max={10} />
		{/if}
	{/snippet}
</Scene>

<style>
	.ground {
		stroke: var(--rt-line);
		stroke-width: 2;
		stroke-linecap: round;
	}
	.umbrella {
		fill: color-mix(in srgb, var(--rt-up) 10%, transparent);
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
