<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, name = 'Roof', life = 25, cost = 12000 } = $props();

	value.age ??= 10;

	const MAX = $derived(life + 5);
	const left = $derived(Math.max(0, life - value.age));
	const monthly = $derived(left > 0 ? Math.round(cost / (left * 12)) : cost);
	const X = (age) => 24 + (Math.min(age, MAX) / MAX) * 272;
	const near = $derived(left <= 3);

	$effect(() => {
		value.left = left;
		value.monthly = monthly;
	});
</script>

<Scene
	label="{name}: how old it is, how many years it has left and what to save each month to replace it."
	stats={[
		{ label: 'Years left', value: left > 0 ? `${left}` : 'Due now', tone: near ? undefined : 'up' },
		{ label: 'Replacement', value: money(cost) },
		{ label: 'Save each month', value: left > 0 ? money(monthly) : 'All of it' }
	]}
>
	<svg viewBox="0 0 320 120">
		<text x="24" y="28" class="tag" font-size="12">{name}</text>
		<text x="296" y="28" text-anchor="end" class="tag" font-size="11">lasts about {life} years</text
		>
		<rect x="24" y="46" width={X(life) - 24} height="24" rx="6" class="life" />
		<rect x="24" y="46" width={X(value.age) - 24} height="24" rx="6" class="used" class:near />
		<line x1={X(life)} x2={X(life)} y1="38" y2="78" class="end" />
		<circle cx={X(value.age)} cy="58" r="9" class="pin" />
		<text x="24" y="98" class="tag" font-size="10">New</text>
		<text x={X(life)} y="98" text-anchor="middle" class="tag" font-size="10">End of life</text>
		<text x={X(value.age)} y="114" text-anchor="middle" class="num" font-size="10"
			>{value.age} yrs old</text
		>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Age"
				bind:value={value.age}
				min={0}
				max={MAX}
				step={1}
				format={(v) => `${v} years`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.life {
		fill: var(--rt-line);
	}
	.used {
		fill: var(--rt-up);
	}
	.used.near {
		fill: var(--rt-gold-3);
	}
	.end {
		stroke: var(--rt-ink-2);
		stroke-width: 2;
		stroke-dasharray: 3 3;
	}
	.pin {
		fill: var(--rt-paper);
		stroke: var(--rt-ink);
		stroke-width: 2;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.num {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.used {
			transition:
				width var(--rt-motion-slow) var(--rt-motion-ease),
				fill var(--rt-motion) var(--rt-motion-ease);
		}
		.pin {
			transition: cx var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}
</style>
