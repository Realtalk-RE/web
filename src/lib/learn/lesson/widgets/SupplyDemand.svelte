<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false } = $props();

	value.demand ??= 0;
	value.supply ??= 0;

	const X0 = 40;
	const X1 = 300;
	const Y0 = 180;
	const Y1 = 20;

	const demandLine = $derived({ a: 40 + value.demand * 6, b: 200 + value.demand * 6 });
	const supplyLine = $derived({ a: 40 + value.supply * 6, b: 200 + value.supply * 6 });

	const meet = $derived.by(() => {
		const d = value.demand * 6;
		const s = value.supply * 6;
		const q = 120 + (d + s) / 2;
		const p = 100 + (d - s) / 2;
		return { q, p };
	});

	const px = (q) => X0 + q;
	const py = (p) => Y0 - p * 0.8;
	const price = $derived(Math.round(300 * (1 + (meet.p - 100) / 160)));

	$effect(() => {
		value.price = price;
		value.priceChange = meet.p - 100;
	});
</script>

<Scene
	label="Supply and demand lines. Where they cross sets the price."
	stats={[
		{
			label: 'Demand',
			value: value.demand > 0 ? 'More buyers' : value.demand < 0 ? 'Fewer buyers' : 'Normal'
		},
		{
			label: 'Supply',
			value: value.supply > 0 ? 'More homes' : value.supply < 0 ? 'Fewer homes' : 'Normal'
		},
		{ label: 'Price', value: `$${price}k`, tone: meet.p > 100 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 200">
		<line x1={X0} x2={X1} y1={Y0} y2={Y0} class="axis" />
		<line x1={X0} x2={X0} y1={Y1} y2={Y0} class="axis" />
		<text x={X0 + 4} y={Y1 + 4} class="tag" font-size="11">Price</text>
		<text x={X1} y="196" text-anchor="end" class="tag" font-size="11">Homes sold</text>
		<line
			class="line demand"
			x1={px(demandLine.a - 20)}
			y1={py(180)}
			x2={px(demandLine.b + 20)}
			y2={py(20)}
		/>
		<line
			class="line supply"
			x1={px(supplyLine.a - 20)}
			y1={py(20)}
			x2={px(supplyLine.b + 20)}
			y2={py(180)}
		/>
		<line class="guide" x1={X0} x2={px(meet.q)} y1={py(meet.p)} y2={py(meet.p)} />
		<circle class="meet" cx={px(meet.q)} cy={py(meet.p)} r="8" />
		<text x={px(demandLine.b + 22)} y={py(14)} class="tag" font-size="11">Demand</text>
		<text x={px(supplyLine.b + 22)} y={py(176)} class="tag" font-size="11">Supply</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Buyers (jobs, people moving in, lower rates)"
				bind:value={value.demand}
				min={-10}
				max={10}
				format={(v) => (v > 0 ? `+${v}` : `${v}`)}
			/>
			<Knob
				label="Homes for sale (new building, listings)"
				bind:value={value.supply}
				min={-10}
				max={10}
				format={(v) => (v > 0 ? `+${v}` : `${v}`)}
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
		stroke-width: 3;
		stroke-linecap: round;
		transition:
			x1 var(--rt-motion-slow) var(--rt-motion-ease),
			x2 var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.demand {
		stroke: var(--rt-blue);
	}
	.supply {
		stroke: var(--rt-ink);
	}
	.guide {
		stroke: var(--rt-ink-2);
		stroke-dasharray: 3 3;
	}
	.meet {
		fill: var(--rt-gold-2);
		stroke: var(--rt-gold-4);
		stroke-width: 2;
		transition:
			cx var(--rt-motion-slow) var(--rt-motion-ease),
			cy var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.meet {
			transition: none;
		}
	}
</style>
