<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.day ??= 0;

	const EVENTS = [
		{ day: 0, name: 'Offer accepted' },
		{ day: 3, name: 'Earnest money in' },
		{ day: 10, name: 'Inspection deadline', guard: true },
		{ day: 17, name: 'Appraisal deadline', guard: true },
		{ day: 21, name: 'Loan deadline', guard: true },
		{ day: 33, name: 'Clear to close' },
		{ day: 35, name: 'Closing Disclosure' },
		{ day: 40, name: 'Closing day' }
	];
	const END = 40;
	const X = (d) => 20 + (d / END) * 280;
	const ROWS = [
		{ name: 20, day: 31 },
		{ name: 92, day: 103 },
		{ name: 44, day: 55 },
		{ name: 118, day: 129 }
	];
	const anchor = (d) => (d === 0 ? 'start' : d === END ? 'end' : 'middle');

	const protections = $derived(EVENTS.filter((e) => e.guard && e.day >= value.day).length);
	const current = $derived(EVENTS.filter((e) => e.day <= value.day).at(-1));

	$effect(() => {
		value.protections = protections;
	});
</script>

<Scene
	label="Forty days of escrow. Each contingency deadline you pass removes a way out."
	stats={[
		{ label: 'Day', value: `${value.day}` },
		{ label: 'Latest step', value: current.name },
		{
			label: 'Ways out left',
			value: `${protections}`,
			tone: protections > 0 ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 140">
		<line x1="20" x2="300" y1="70" y2="70" class="track" />
		<line x1="20" x2={X(value.day)} y1="70" y2="70" class="done" />
		{#each EVENTS as e, i (e.name)}
			<g class="stop" class:past={e.day <= value.day} class:guard={e.guard}>
				<circle cx={X(e.day)} cy="70" r={e.guard ? 7 : 5} />
				<text
					x={X(e.day)}
					y={ROWS[i % 4].name}
					text-anchor={anchor(e.day)}
					class="tag"
					font-size="9">{e.name}</text
				>
				<text x={X(e.day)} y={ROWS[i % 4].day} text-anchor={anchor(e.day)} class="tag" font-size="9"
					>Day {e.day}</text
				>
			</g>
		{/each}
		<circle cx={X(value.day)} cy="70" r="10" class="you" />
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Days since the offer"
				bind:value={value.day}
				min={0}
				max={END}
				format={(v) => `Day ${v}`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.track {
		stroke: var(--rt-line);
		stroke-width: 6;
		stroke-linecap: round;
	}
	.done {
		stroke: var(--rt-blue);
		stroke-width: 6;
		stroke-linecap: round;
	}
	.stop circle {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 2;
		transition: fill var(--rt-motion) ease;
		transform-box: fill-box;
		transform-origin: center;
	}
	.stop.guard circle {
		stroke: var(--rt-up);
	}
	.stop.past circle {
		fill: var(--rt-blue);
		stroke: var(--rt-blue);
	}
	.you {
		fill: var(--rt-blue);
		opacity: 0.3;
		transition: cx var(--rt-motion) var(--rt-motion-ease);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.stop.past circle {
			animation: pop var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}
	@keyframes pop {
		40% {
			scale: 1.4;
		}
	}
</style>
