<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, base = 500000 } = $props();

	value.claim ??= 1200000;
	value.umbrella ??= 0;

	const MAX = 3000000;
	const H = 120;
	const covered = $derived(Math.min(value.claim, base + value.umbrella));
	const youOwe = $derived(value.claim - covered);
	const h = (n) => (n / MAX) * H;

	$effect(() => {
		value.youOwe = youOwe;
	});
</script>

<Scene
	label="A lawsuit stacked against your policy's liability limit and an umbrella on top."
	stats={[
		{ label: 'Policies pay', value: money(covered) },
		{ label: 'You pay', value: money(youOwe), tone: youOwe === 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 190">
		<line x1="16" x2="304" y1="160" y2="160" class="axis" />
		<rect x="60" y={160 - h(base)} width="80" height={h(base)} class="base" />
		<rect
			x="60"
			y={160 - h(base) - h(value.umbrella)}
			width="80"
			height={h(value.umbrella)}
			class="umb"
		/>
		<path
			d="M 50,{158 - h(base) - h(value.umbrella)} Q 100,{128 -
				h(base) -
				h(value.umbrella)} 150,{158 - h(base) - h(value.umbrella)} Z"
			class="canopy"
		/>
		<text x="100" y="178" text-anchor="middle" class="tag" font-size="11">Your coverage</text>
		<rect x="190" y={160 - h(value.claim)} width="80" height={h(value.claim)} class="claim" />
		<text x="230" y="178" text-anchor="middle" class="tag" font-size="11">The lawsuit</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Size of the lawsuit"
				bind:value={value.claim}
				min={100000}
				max={MAX}
				step={100000}
				format={money}
			/>
			<Knob
				label="Umbrella policy"
				bind:value={value.umbrella}
				min={0}
				max={2000000}
				step={1000000}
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
	.base {
		fill: var(--rt-ink-2);
	}
	.umb {
		fill: var(--rt-blue);
	}
	.canopy {
		fill: var(--rt-blue);
		opacity: 0.6;
	}
	.claim {
		fill: var(--rt-gold-3);
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
