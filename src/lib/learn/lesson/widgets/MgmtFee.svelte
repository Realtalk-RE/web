<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, rent = 2000, hours = 3 } = $props();

	value.fee ??= 9;
	value.hourly ??= 25;

	const hire = $derived(rent * (value.fee / 100));
	const self = $derived(hours * value.hourly);
	const hireWins = $derived(hire < self);
	const SCALE = 120 / 450;

	$effect(() => {
		value.hireWins = hireWins;
	});
</script>

<Scene
	label="A manager's monthly fee next to what your own hours are worth."
	stats={[
		{ label: 'Manager fee a month', value: money(hire) },
		{ label: `Your ${hours} hours a month`, value: money(self) },
		{ label: 'Cheaper', value: hireWins ? 'Hire' : 'Self-manage', tone: 'up' }
	]}
>
	<svg viewBox="0 0 320 170">
		<line x1="16" x2="304" y1="146" y2="146" class="axis" />
		<rect
			x="60"
			y={146 - hire * SCALE}
			width="70"
			height={hire * SCALE}
			rx="4"
			class="bar fee"
			class:win={hireWins}
		/>
		<text x="95" y="162" text-anchor="middle" class="tag" font-size="11">Manager</text>
		<rect
			x="190"
			y={146 - self * SCALE}
			width="70"
			height={self * SCALE}
			rx="4"
			class="bar you"
			class:win={!hireWins}
		/>
		<text x="225" y="162" text-anchor="middle" class="tag" font-size="11">Your time</text>
		{#each Array.from({ length: hours }, (_, i) => i) as h (h)}
			<circle cx={208 + h * 17} cy="16" r="7" class="clock" />
		{/each}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Manager fee"
				bind:value={value.fee}
				min={6}
				max={12}
				format={(v) => `${v}% of rent`}
			/>
			<Knob
				label="What an hour of your time is worth"
				bind:value={value.hourly}
				min={20}
				max={150}
				step={5}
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
		fill: var(--rt-ink-2);
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease),
			fill var(--rt-motion) ease;
	}
	.bar.win {
		fill: var(--rt-up);
	}
	.clock {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 2;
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
