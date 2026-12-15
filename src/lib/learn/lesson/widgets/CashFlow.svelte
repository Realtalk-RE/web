<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, mortgage = 1400 } = $props();

	value.rent ??= 1800;
	value.expenses ??= 600;

	const BASE = 176;
	const SCALE = 140 / 4000;

	const cashFlow = $derived(value.rent - mortgage - value.expenses);
	const rentH = $derived(value.rent * SCALE);
	const mortgageH = $derived(mortgage * SCALE);
	const expenseH = $derived(value.expenses * SCALE);
	const coins = $derived(Math.max(0, Math.min(8, Math.round(cashFlow / 120))));

	$effect(() => {
		value.cashFlow = cashFlow;
	});
</script>

<Scene
	label="Rent on the left. Mortgage, expenses and what is left over stacked on the right."
	stats={[
		{ label: 'Rent', value: money(value.rent) },
		{ label: 'Costs', value: money(mortgage + value.expenses) },
		{ label: 'Cash flow', value: money(cashFlow), tone: cashFlow > 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 200">
		<line x1="16" x2="304" y1={BASE} y2={BASE} class="axis" />
		<rect
			class="bar rent"
			x="36"
			width="72"
			y={BASE - 140}
			height="140"
			style:scale="1 {rentH / 140}"
		/>
		<text x="72" y="194" text-anchor="middle" class="tag" font-size="11">Rent</text>

		<rect
			class="bar mortgage"
			x="132"
			width="72"
			y={BASE - 140}
			height="140"
			style:scale="1 {mortgageH / 140}"
		/>
		<rect
			class="bar expenses"
			x="132"
			width="72"
			y={BASE - 140}
			height="140"
			style:scale="1 {expenseH / 140}"
			style:translate="0 {-mortgageH}px"
		/>
		{#if cashFlow >= 0}
			<rect
				class="bar flow"
				x="132"
				width="72"
				y={BASE - 140}
				height="140"
				style:scale="1 {(cashFlow * SCALE) / 140}"
				style:translate="0 {-(mortgageH + expenseH)}px"
			/>
		{:else}
			<rect
				class="short"
				x="132"
				width="72"
				y={BASE - mortgageH - expenseH}
				height={-cashFlow * SCALE}
			/>
		{/if}
		<text x="168" y="194" text-anchor="middle" class="tag" font-size="11">Where it goes</text>

		<path
			class="jar"
			d="M 244,96 L 244,170 Q 244,176 250,176 L 290,176 Q 296,176 296,170 L 296,96"
		/>
		{#each Array.from({ length: coins }, (_, i) => i) as i (i)}
			<ellipse
				class="coin"
				cx={258 + (i % 2) * 22}
				cy={166 - Math.floor(i / 2) * 14}
				rx="10"
				ry="5"
				style:animation-delay="{i * 60}ms"
			/>
		{/each}
		<text x="270" y="194" text-anchor="middle" class="tag" font-size="11">Yours</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Monthly rent"
				bind:value={value.rent}
				min={1000}
				max={4000}
				step={50}
				format={money}
			/>
			<Knob
				label="Taxes, insurance, repairs, vacancy"
				bind:value={value.expenses}
				min={200}
				max={1500}
				step={25}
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
		transform-box: fill-box;
		transform-origin: bottom;
		transition:
			scale var(--rt-motion-slow) var(--rt-motion-ease),
			translate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.rent {
		fill: var(--rt-blue);
	}
	.mortgage {
		fill: var(--rt-ink);
	}
	.expenses {
		fill: var(--rt-ink-2);
	}
	.flow {
		fill: var(--rt-up);
	}
	.short {
		fill: none;
		stroke: var(--rt-error);
		stroke-width: 2;
		stroke-dasharray: 5 4;
	}
	.jar {
		fill: var(--rt-paper);
		stroke: var(--rt-ink-2);
		stroke-width: 2;
	}
	.coin {
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 1.5;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.coin {
			animation: drop var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
	}
	@keyframes drop {
		from {
			translate: 0 -70px;
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.bar {
			transition: none;
		}
	}
</style>
