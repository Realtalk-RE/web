<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, principalInterest = 1700, taxes = 350 } = $props();

	value.premium ??= 1800;

	const insurance = $derived(value.premium / 12);
	const total = $derived(principalInterest + taxes + insurance);
	const SCALE = 140 / 3200;
	const parts = $derived([
		{ name: 'Principal and interest', amount: principalInterest, cls: 'pi' },
		{ name: 'Taxes', amount: taxes, cls: 'tx' },
		{ name: 'Insurance', amount: insurance, cls: 'ins' }
	]);
	const stacked = $derived(
		parts.map((p, i) => ({
			...p,
			below: parts.slice(0, i).reduce((sum, q) => sum + q.amount, 0)
		}))
	);

	$effect(() => {
		value.total = total;
	});
</script>

<Scene
	label="A monthly payment stacked from principal and interest, taxes and insurance."
	stats={[
		{ label: 'Insurance per month', value: money(insurance) },
		{ label: 'Full payment', value: money(total) }
	]}
>
	<svg viewBox="0 0 320 180">
		<line x1="16" x2="304" y1="160" y2="160" class="axis" />
		{#each stacked as p (p.name)}
			<rect
				x="110"
				y={160 - (p.below + p.amount) * SCALE}
				width="100"
				height={p.amount * SCALE}
				class="seg {p.cls}"
			/>
			<text x="220" y={160 - (p.below + p.amount / 2) * SCALE + 4} class="tag" font-size="11"
				>{p.name}</text
			>
		{/each}
		<text x="160" y="176" text-anchor="middle" class="tag" font-size="11">One monthly payment</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Yearly insurance premium"
				bind:value={value.premium}
				min={1000}
				max={9000}
				step={100}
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
	.seg {
		transition:
			y var(--rt-motion-slow) var(--rt-motion-ease),
			height var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.pi {
		fill: var(--rt-ink);
	}
	.tx {
		fill: var(--rt-ink-2);
	}
	.ins {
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
