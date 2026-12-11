<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, appraisal = 380000, ltv = 80 } = $props();

	value.price ??= 400000;

	const loan = $derived(Math.min(value.price, appraisal) * (ltv / 100));
	const cash = $derived(value.price - loan);
	const gap = $derived(Math.max(0, value.price - appraisal));
	const SCALE = 130 / 420000;

	$effect(() => {
		value.cash = cash;
	});
</script>

<Scene
	label="The price next to a low appraisal. The lender only lends against the lower one."
	stats={[
		{ label: 'Appraisal gap', value: money(gap) },
		{ label: `Loan (${ltv}% of the lower)`, value: money(loan) },
		{ label: 'Cash you bring', value: money(cash), tone: cash <= 80000 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 170">
		<line x1="16" x2="304" y1="150" y2="150" class="axis" />
		<rect
			x="50"
			y={150 - value.price * SCALE}
			width="80"
			height={value.price * SCALE}
			rx="4"
			class="bar price"
		/>
		{#if gap > 0}
			<rect
				x="50"
				y={150 - value.price * SCALE}
				width="80"
				height={gap * SCALE}
				rx="4"
				class="bar gap"
			/>
		{/if}
		<text x="90" y="166" text-anchor="middle" class="tag" font-size="11">Price</text>
		<rect
			x="190"
			y={150 - appraisal * SCALE}
			width="80"
			height={appraisal * SCALE}
			rx="4"
			class="bar appr"
		/>
		<rect x="190" y={150 - loan * SCALE} width="80" height={loan * SCALE} rx="4" class="bar loan" />
		<text x="230" y="166" text-anchor="middle" class="tag" font-size="11">Appraisal</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Price after negotiating"
				bind:value={value.price}
				min={360000}
				max={400000}
				step={2000}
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
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.price {
		fill: var(--rt-ink-2);
	}
	.gap {
		fill: var(--rt-gold-3);
	}
	.appr {
		fill: var(--rt-line);
	}
	.loan {
		fill: var(--rt-blue);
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
