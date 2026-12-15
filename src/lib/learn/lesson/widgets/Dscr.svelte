<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, target = 1.25 } = $props();

	value.income ??= 2100;
	value.debt ??= 1900;

	const ratio = $derived(value.income / value.debt);
	const tilt = $derived(Math.max(-14, Math.min(14, (value.debt - value.income) / 60)));
	const leftH = $derived(24 + (value.income / 4000) * 60);
	const rightH = $derived(24 + (value.debt / 4000) * 60);

	$effect(() => {
		value.ratio = ratio;
	});
</script>

<Scene
	label="A balance scale: the property's income on the left, the loan payment on the right."
	stats={[
		{ label: 'Income', value: money(value.income) },
		{ label: 'Loan payment', value: money(value.debt) },
		{ label: 'DSCR', value: ratio.toFixed(2), tone: ratio >= target ? 'up' : undefined }
	]}
>
	<svg viewBox="0 0 320 200">
		<path d="M 140,186 L 160,96 L 180,186 Z" class="post" />
		<g class="beam" style:rotate="{tilt}deg">
			<line x1="60" x2="260" y1="96" y2="96" class="bar" />
			<line x1="80" x2="80" y1="96" y2="120" class="string" />
			<line x1="240" x2="240" y1="96" y2="120" class="string" />
			<g class="pan" style:rotate="{-tilt}deg" style:transform-origin="80px 120px">
				<rect x="50" y={120} width="60" height={leftH} rx="6" class="income" />
				<text x="80" y={120 + leftH / 2 + 4} text-anchor="middle" class="in" font-size="11"
					>Rent</text
				>
			</g>
			<g class="pan" style:rotate="{-tilt}deg" style:transform-origin="240px 120px">
				<rect x="210" y={120} width="60" height={rightH} rx="6" class="debt" />
				<text x="240" y={120 + rightH / 2 + 4} text-anchor="middle" class="in on-ink" font-size="11"
					>Loan</text
				>
			</g>
		</g>
		<circle cx="160" cy="96" r="6" class="pin" />
		<text x="160" y="40" text-anchor="middle" class="big" font-size="24">{ratio.toFixed(2)}×</text>
		<text x="160" y="58" text-anchor="middle" class="tag" font-size="11"
			>Lenders want {target.toFixed(2)}× or more</text
		>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Property income (monthly)"
				bind:value={value.income}
				min={1000}
				max={4000}
				step={50}
				format={money}
			/>
			<Knob
				label="Loan payment (monthly)"
				bind:value={value.debt}
				min={1000}
				max={4000}
				step={50}
				format={money}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.post {
		fill: var(--rt-ink-2);
	}
	.beam {
		transform-box: view-box;
		transform-origin: 160px 96px;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.pan {
		transform-box: view-box;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.bar {
		stroke: var(--rt-ink);
		stroke-width: 6;
		stroke-linecap: round;
	}
	.string {
		stroke: var(--rt-ink-2);
		stroke-width: 2;
	}
	.income {
		fill: var(--rt-up);
		transition: height var(--rt-motion) ease;
	}
	.debt {
		fill: var(--rt-ink);
		transition: height var(--rt-motion) ease;
	}
	.in {
		fill: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.in.on-ink {
		fill: var(--rt-paper);
	}
	.pin {
		fill: var(--rt-paper);
		stroke: var(--rt-ink);
		stroke-width: 3;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	.big {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	@media (prefers-reduced-motion: reduce) {
		.beam,
		.pan,
		.income,
		.debt {
			transition: none;
		}
	}
</style>
