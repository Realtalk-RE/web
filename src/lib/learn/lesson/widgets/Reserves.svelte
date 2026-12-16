<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false } = $props();

	value.monthly ??= 100;

	const SYSTEMS = [
		{ name: 'Water heater', life: 10, age: 8, cost: 1500 },
		{ name: 'HVAC', life: 15, age: 10, cost: 8000 },
		{ name: 'Appliances', life: 12, age: 6, cost: 3000 },
		{ name: 'Roof', life: 25, age: 18, cost: 12000 }
	];
	const YEARS = 15;

	const events = SYSTEMS.flatMap((s) => {
		const out = [];
		for (let y = s.life - s.age; y <= YEARS; y += s.life) out.push({ ...s, year: y });
		return out;
	}).sort((a, b) => a.year - b.year);

	const series = $derived.by(() => {
		let balance = 0;
		const points = [0];
		for (let m = 1; m <= YEARS * 12; m++) {
			balance += value.monthly;
			for (const e of events) if (e.year * 12 === m) balance -= e.cost;
			points.push(balance);
		}
		return points;
	});
	const low = $derived(Math.min(...series));
	const X = (m) => 20 + (m / (YEARS * 12)) * 284;
	const Y = (b) => 80 - b / 900;
	const path = $derived(series.map((b, m) => `${m ? 'L' : 'M'} ${X(m)},${Y(b)}`).join(' '));

	$effect(() => {
		value.low = low;
	});
</script>

<Scene
	label="Fifteen years of a reserve account as systems wear out and get replaced."
	stats={[
		{ label: 'Set aside a month', value: money(value.monthly) },
		{ label: 'Lowest balance', value: money(low), tone: low >= 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 192">
		<line x1="20" x2="304" y1="80" y2="80" class="zero" />
		<text x="20" y="74" class="tag" font-size="10">$0</text>
		{#each events as e, i (e.name + e.year)}
			<line x1={X(e.year * 12)} x2={X(e.year * 12)} y1="140" y2="24" class="tick" />
			<circle cx={X(e.year * 12)} cy="16" r="7" class="pin" />
			<text x={X(e.year * 12)} y="19.5" text-anchor="middle" class="num" font-size="9">{i + 1}</text
			>
			<text x={20 + (i % 2) * 142} y={158 + Math.floor(i / 2) * 12} class="tag" font-size="9"
				>{i + 1}. {e.name}, year {e.year}</text
			>
		{/each}
		{#key value.monthly}
			<path d={path} class="line" class:short={low < 0} pathLength="1" />
		{/key}
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Reserves set aside each month"
				bind:value={value.monthly}
				min={50}
				max={500}
				step={25}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.zero {
		stroke: var(--rt-ink-2);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.tick {
		stroke: var(--rt-line);
		stroke-width: 1;
	}
	.pin {
		fill: var(--rt-ink-2);
	}
	.num {
		fill: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.line {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.line.short {
		stroke: var(--rt-gold-3);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.line {
			stroke-dasharray: 1;
			animation: draw var(--rt-motion-slow) var(--rt-motion-ease-out) both;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
