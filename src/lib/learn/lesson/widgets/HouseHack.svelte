<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, payment = 3200 } = $props();

	value.units ??= 2;
	value.rent ??= 1100;

	const rented = $derived(value.units - 1);
	const income = $derived(rented * value.rent);
	const youPay = $derived(payment - income);
	const covered = $derived(Math.min(1, income / payment));

	$effect(() => {
		value.youPay = youPay;
	});
</script>

<Scene
	label="A small building. You live in one unit and the others pay rent toward the mortgage."
	stats={[
		{ label: 'Mortgage', value: money(payment) },
		{ label: 'Tenants pay', value: money(income) },
		{ label: 'You pay', value: money(Math.max(youPay, 0)), tone: youPay <= 0 ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 200">
		<path d="M 30,60 L 160,16 L 290,60 Z" class="roof" />
		{#each [0, 1, 2, 3] as i (i)}
			{@const ux = 40 + (i % 2) * 124}
			{@const uy = i < 2 ? 112 : 64}
			<g class="unit" class:open={i >= value.units} class:mine={i === 0}>
				<rect x={ux} y={uy} width="116" height="44" rx="4" />
				<text x={ux + 58} y={uy + 27} text-anchor="middle" font-size="12">
					{i >= value.units ? '' : i === 0 ? 'You' : 'Tenant'}
				</text>
			</g>
		{/each}
		<rect x="40" y="172" width="240" height="14" rx="7" class="meter" />
		<rect x="40" y="172" width="240" height="14" rx="7" class="fill" style:scale="{covered} 1" />
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Units in the building"
				bind:value={value.units}
				min={2}
				max={4}
				format={(v) => `${v} units`}
			/>
			<Knob
				label="Rent per tenant unit"
				bind:value={value.rent}
				min={600}
				max={2000}
				step={50}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.roof {
		fill: var(--rt-ink);
	}
	.unit rect {
		fill: var(--rt-paper);
		stroke: var(--rt-ink-2);
		stroke-width: 2;
		transition:
			opacity var(--rt-motion) ease,
			fill var(--rt-motion) ease;
	}
	.unit text {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.unit.mine rect {
		fill: var(--rt-blue);
		stroke: var(--rt-blue);
	}
	.unit.mine text {
		fill: var(--rt-on-cta);
	}
	.unit.open rect {
		opacity: 0.25;
		stroke-dasharray: 4 4;
	}
	.meter {
		fill: var(--rt-line);
	}
	.fill {
		fill: var(--rt-up);
		transform-box: fill-box;
		transform-origin: left;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	@media (prefers-reduced-motion: reduce) {
		.fill {
			transition: none;
		}
	}
</style>
