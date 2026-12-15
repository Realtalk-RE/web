<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, rate = 3, rent = 1800, payment = 1500 } = $props();

	value.year ??= 0;

	const grow = $derived((1 + rate / 100) ** value.year);
	const dollar = $derived(1 / grow);
	const rentNow = $derived(rent * grow);
	const SCALE = 120 / 4400;

	$effect(() => {
		value.rentNow = rentNow;
		value.dollar = dollar;
	});
</script>

<Scene
	label="Over time a dollar buys less, rent rises, and a fixed mortgage payment stays the same."
	stats={[
		{ label: 'A dollar buys', value: `${Math.round(dollar * 100)}¢` },
		{ label: 'Rent', value: money(rentNow), tone: value.year > 0 ? 'up' : undefined },
		{ label: 'Fixed payment', value: money(payment) }
	]}
>
	<svg viewBox="0 0 320 190">
		<g class="bill" style:scale={0.4 + dollar * 0.6}>
			<rect x="20" y="70" width="100" height="52" rx="6" class="note" />
			<circle cx="70" cy="96" r="15" class="seal" />
			<text x="70" y="101" text-anchor="middle" class="mark" font-size="16">$1</text>
		</g>
		<line x1="150" x2="304" y1="170" y2="170" class="axis" />
		<rect
			x="164"
			y={170 - 120}
			width="56"
			height="120"
			class="bar rent"
			style:scale="1 {(rentNow * SCALE) / 120}"
		/>
		<rect
			x="236"
			y={170 - 120}
			width="56"
			height="120"
			class="bar pay"
			style:scale="1 {(payment * SCALE) / 120}"
		/>
		<text x="192" y="186" text-anchor="middle" class="tag" font-size="11">Rent</text>
		<text x="264" y="186" text-anchor="middle" class="tag" font-size="11">Mortgage</text>
		<text x="70" y="150" text-anchor="middle" class="tag" font-size="11">Year {value.year}</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Years from now"
				bind:value={value.year}
				min={0}
				max={30}
				format={(v) => `${v} yrs`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.bill {
		transform-box: fill-box;
		transform-origin: center;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.note {
		fill: var(--rt-up);
	}
	.seal {
		fill: var(--rt-paper);
	}
	.mark {
		fill: var(--rt-up);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.bar {
		transform-box: fill-box;
		transform-origin: bottom;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.rent {
		fill: var(--rt-blue);
	}
	.pay {
		fill: var(--rt-ink);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.bill,
		.bar {
			transition: none;
		}
	}
</style>
