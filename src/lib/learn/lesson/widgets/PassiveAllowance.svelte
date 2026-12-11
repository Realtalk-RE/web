<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false } = $props();

	value.income ??= 90000;

	const allowance = $derived(Math.max(0, Math.min(25000, 25000 - (value.income - 100000) / 2)));
	const X0 = 24;
	const W = 272;
	const x = (inc) => X0 + ((inc - 60000) / 120000) * W;
	const y = (a) => 150 - (a / 25000) * 100;

	$effect(() => {
		value.allowance = allowance;
	});
</script>

<Scene
	label="The $25,000 rental loss allowance shrinks as income rises from $100,000 to $150,000."
	stats={[
		{ label: 'Modified AGI', value: money(value.income) },
		{ label: 'Losses you can use', value: money(allowance), tone: allowance > 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 180">
		<line x1={X0} x2={X0 + W} y1="150" y2="150" class="axis" />
		<path
			d="M {x(60000)},{y(25000)} L {x(100000)},{y(25000)} L {x(150000)},{y(0)} L {x(180000)},{y(0)}"
			class="line"
		/>
		{#each [100000, 150000] as m (m)}
			<line x1={x(m)} x2={x(m)} y1="40" y2="150" class="guide" />
			<text x={x(m)} y="168" text-anchor="middle" class="tag" font-size="11">{money(m)}</text>
		{/each}
		<text x={X0} y={y(25000) - 8} class="tag" font-size="11">$25,000</text>
		<circle cx={x(value.income)} cy={y(allowance)} r="8" class="dot" />
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Your modified adjusted gross income"
				bind:value={value.income}
				min={60000}
				max={180000}
				step={1000}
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
	.line {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.guide {
		stroke: var(--rt-line);
		stroke-dasharray: 3 3;
	}
	.dot {
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 2;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
