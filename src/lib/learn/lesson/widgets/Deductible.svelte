<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false } = $props();

	value.deductible ??= 1000;

	const premium = $derived(Math.round(2400 * (1000 / value.deductible) ** 0.22));
	const tilt = $derived(((value.deductible - 1000) / 9000) * 22 - 6);

	$effect(() => {
		value.premium = premium;
	});
</script>

<Scene
	label="A seesaw: raise the deductible and the yearly premium drops."
	stats={[
		{ label: 'Deductible', value: money(value.deductible) },
		{ label: 'Premium per year', value: money(premium) },
		{
			label: 'Saved vs $1,000',
			value: money(2400 - premium),
			tone: premium < 2400 ? 'up' : undefined
		}
	]}
>
	<svg viewBox="0 0 320 170">
		<path d="M 146,150 L 160,118 L 174,150 Z" class="post" />
		<g class="board" style:rotate="{tilt}deg">
			<rect x="40" y="110" width="240" height="8" rx="4" class="plank" />
			<rect
				x="56"
				y={110 - 22 - (value.deductible / 10000) * 40}
				width="64"
				height={22 + (value.deductible / 10000) * 40}
				rx="6"
				class="ded"
			/>
			<text x="88" y="104" text-anchor="middle" class="in" font-size="11">You pay</text>
			<rect
				x="200"
				y={110 - 22 - (premium / 2400) * 40}
				width="64"
				height={22 + (premium / 2400) * 40}
				rx="6"
				class="prem"
			/>
			<text x="232" y="104" text-anchor="middle" class="in" font-size="11">Premium</text>
		</g>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Deductible"
				bind:value={value.deductible}
				min={500}
				max={10000}
				step={250}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.post {
		fill: var(--rt-ink-2);
	}
	.board {
		transform-box: view-box;
		transform-origin: 160px 114px;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.plank {
		fill: var(--rt-ink);
	}
	.ded {
		fill: var(--rt-gold-3);
	}
	.prem {
		fill: var(--rt-blue);
	}
	.in {
		fill: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-weight: 700;
	}
	@media (prefers-reduced-motion: reduce) {
		.board {
			transition: none;
		}
	}
</style>
