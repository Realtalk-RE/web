<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false, shock = 0 } = $props();

	value.rate ??= 4;

	const inflation = $derived(
		Math.max(0, Math.round((2 + shock + 0.8 * (4 - value.rate)) * 10) / 10)
	);
	const unemployment = $derived(Math.round((4.3 + 0.5 * (value.rate - 4)) * 10) / 10);
	const tilt = $derived(
		Math.max(-14, Math.min(14, (inflation - 2) * 3 - (unemployment - 4.3) * 6))
	);

	$effect(() => {
		value.inflation = inflation;
		value.unemployment = unemployment;
	});
</script>

<Scene
	label="A balance between inflation and jobs. Raising the rate cools inflation and costs jobs."
	stats={[
		{ label: 'Fed rate', value: `${value.rate.toFixed(2)}%` },
		{ label: 'Inflation', value: `${inflation}%`, tone: inflation <= 2.5 ? 'up' : undefined },
		{
			label: 'Unemployment',
			value: `${unemployment}%`,
			tone: unemployment < 5.5 ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 170">
		<path d="M 160,140 L 146,160 L 174,160 Z" class="pivot" />
		<g class="beam" style:rotate="{tilt}deg">
			<rect x="40" y="134" width="240" height="8" rx="4" class="bar" />
			<g>
				<rect
					x="40"
					y={112 - inflation * 8}
					width="60"
					height={22 + inflation * 8}
					rx="6"
					class="weight infl"
				/>
				<text x="70" y="126" text-anchor="middle" class="in" font-size="11">Prices</text>
			</g>
			<g>
				<rect
					x="220"
					y={112 - unemployment * 4}
					width="60"
					height={22 + unemployment * 4}
					rx="6"
					class="weight jobs"
				/>
				<text x="250" y="126" text-anchor="middle" class="in" font-size="11">Jobless</text>
			</g>
		</g>
		<text x="70" y="24" text-anchor="middle" class="tag" font-size="11">Target 2%</text>
		<text x="250" y="24" text-anchor="middle" class="tag" font-size="11">Max employment</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Federal funds rate"
				bind:value={value.rate}
				min={0}
				max={8}
				step={0.25}
				format={(v) => `${v.toFixed(2)}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.pivot {
		fill: var(--rt-ink-2);
	}
	.beam {
		transform-box: view-box;
		transform-origin: 160px 138px;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.bar {
		fill: var(--rt-ink);
	}
	.weight {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.infl {
		fill: var(--rt-gold-3);
	}
	.jobs {
		fill: var(--rt-blue);
	}
	.in {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 700;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.beam,
		.weight {
			transition: none;
		}
	}
</style>
