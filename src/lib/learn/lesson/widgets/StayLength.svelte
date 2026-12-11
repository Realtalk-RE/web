<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.nights ??= 12;

	const short = $derived(value.nights <= 7);
	const DAY = 288 / 31;

	$effect(() => {
		value.short = short;
	});
</script>

<Scene
	label="A month calendar showing how long the average guest stays."
	stats={[
		{ label: 'Average stay', value: `${value.nights} nights` },
		{
			label: 'Passive rental rules',
			value: short ? 'Don’t apply' : 'Apply',
			tone: short ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 110">
		{#each Array.from({ length: 31 }, (_, i) => i) as d (d)}
			<rect
				x={16 + d * DAY}
				y="40"
				width={DAY - 2}
				height="30"
				rx="3"
				class="day"
				class:stay={d < value.nights}
			/>
		{/each}
		<line x1={16 + 7 * DAY - 1} x2={16 + 7 * DAY - 1} y1="30" y2="80" class="mark" />
		<text x={16 + 7 * DAY} y="24" text-anchor="middle" class="tag" font-size="11">7 nights</text>
		<text x="16" y="98" class="tag" font-size="11">One guest’s stay</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Average guest stay"
				bind:value={value.nights}
				min={1}
				max={31}
				format={(v) => `${v} nights`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.day {
		fill: var(--rt-line);
		transition: fill var(--rt-motion) ease;
	}
	.day.stay {
		fill: var(--rt-blue);
	}
	.mark {
		stroke: var(--rt-ink);
		stroke-width: 2;
		stroke-dasharray: 4 3;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
