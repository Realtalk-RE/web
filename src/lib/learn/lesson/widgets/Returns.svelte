<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let {
		value = $bindable({}),
		locked = false,
		price = 300000,
		down = 60000,
		paydown = 4000,
		taxSavings = 2500
	} = $props();

	value.cashFlow ??= 1200;
	value.appreciation ??= 0;

	const growth = $derived(price * (value.appreciation / 100));
	const total = $derived(value.cashFlow + growth + paydown + taxSavings);
	const roi = $derived(Math.round((total / down) * 1000) / 10);
	const cashOnly = $derived(Math.round((value.cashFlow / down) * 1000) / 10);
	const SCALE = 130 / 31000;
	const parts = $derived([
		{ name: 'Cash flow', amount: value.cashFlow, cls: 'cf' },
		{ name: 'Loan paydown', amount: paydown, cls: 'pd' },
		{ name: 'Tax savings', amount: taxSavings, cls: 'tx' },
		{ name: 'Appreciation', amount: growth, cls: 'ap' }
	]);
	const stacked = $derived(
		parts.map((p, i) => ({ ...p, below: parts.slice(0, i).reduce((s, q) => s + q.amount, 0) }))
	);

	$effect(() => {
		value.roi = roi;
	});
</script>

<Scene
	label="A year of returns on a rental stacked by where they come from."
	stats={[
		{ label: 'Cash flow alone', value: `${cashOnly}%` },
		{ label: 'Everything it earns', value: money(total) },
		{ label: 'Total return on cash', value: `${roi}%`, tone: roi >= 20 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 170">
		<line x1="16" x2="304" y1="150" y2="150" class="axis" />
		{#each stacked as p, i (p.name)}
			<rect
				x="70"
				y={150 - (p.below + p.amount) * SCALE}
				width="80"
				height={p.amount * SCALE}
				class="seg {p.cls}"
			/>
			<rect x="176" y={20 + (3 - i) * 30} width="12" height="12" rx="3" class={p.cls} />
			<text x="196" y={31 + (3 - i) * 30} class="tag" font-size="11"
				>{p.name} {money(p.amount)}</text
			>
		{/each}
		<text x="110" y="166" text-anchor="middle" class="tag" font-size="11">One year</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Cash flow a year"
				bind:value={value.cashFlow}
				min={0}
				max={6000}
				step={200}
				format={money}
			/>
			<Knob
				label="Appreciation a year"
				bind:value={value.appreciation}
				min={0}
				max={6}
				step={0.5}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.seg {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.cf {
		fill: var(--rt-up);
	}
	.pd {
		fill: var(--rt-ink-2);
	}
	.tx {
		fill: var(--rt-gold-3);
	}
	.ap {
		fill: var(--rt-blue);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.seg {
			transition: none;
		}
	}
</style>
