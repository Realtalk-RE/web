<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, deductible = 2500 } = $props();

	value.loss ??= 3000;

	const payout = $derived(Math.max(0, value.loss - deductible));
	const SCALE = 260 / 30000;
	const worth = $derived(payout >= 5000);

	$effect(() => {
		value.payout = payout;
	});
</script>

<Scene
	label="A loss split into the part you pay, the deductible, and the part the insurer pays."
	stats={[
		{ label: 'You pay', value: money(Math.min(value.loss, deductible)) },
		{ label: 'Insurer pays', value: money(payout), tone: payout > 0 ? 'up' : undefined },
		{ label: 'File a claim?', value: worth ? 'Probably' : 'Pay it yourself' }
	]}
>
	<svg viewBox="0 0 320 110">
		<rect x="30" y="40" width="260" height="32" rx="6" class="track" />
		<rect
			x="30"
			y="40"
			width={Math.min(value.loss, deductible) * SCALE}
			height="32"
			rx="6"
			class="you"
		/>
		<rect
			x={30 + deductible * SCALE}
			y="40"
			width={payout * SCALE}
			height="32"
			rx="6"
			class="ins"
		/>
		<line x1={30 + deductible * SCALE} x2={30 + deductible * SCALE} y1="30" y2="82" class="mark" />
		<text x={30 + deductible * SCALE} y="24" text-anchor="middle" class="tag" font-size="11"
			>Deductible {money(deductible)}</text
		>
		<text x="30" y="98" class="tag" font-size="11">Size of the loss: {money(value.loss)}</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Size of the loss"
				bind:value={value.loss}
				min={500}
				max={30000}
				step={250}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.track {
		fill: var(--rt-line);
	}
	.you {
		fill: var(--rt-gold-3);
		transition: width var(--rt-motion) var(--rt-motion-ease);
	}
	.ins {
		fill: var(--rt-up);
		transition: width var(--rt-motion) var(--rt-motion-ease);
	}
	.mark {
		stroke: var(--rt-ink);
		stroke-width: 2;
		stroke-dasharray: 4 3;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
</style>
