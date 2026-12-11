<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money, monthlyPayment } from '../format.js';

	let { value = $bindable({}), locked = false, budget = 2200, loan = 350000 } = $props();

	value.rate ??= 6.5;

	const MIN = 2;
	const MAX = 10;
	const X0 = 150;
	const X1 = 304;
	const Y0 = 180;
	const Y1 = 30;

	const payment = $derived(monthlyPayment(loan, value.rate));
	const buyingPower = $derived(budget / monthlyPayment(1, value.rate));
	const houseScale = $derived(Math.min(1.25, buyingPower / 450000));

	const pMin = $derived(monthlyPayment(loan, MIN));
	const pMax = $derived(monthlyPayment(loan, MAX));
	const x = (rate) => X0 + ((rate - MIN) / (MAX - MIN)) * (X1 - X0);
	const y = (p) => Y0 - ((p - pMin) / (pMax - pMin)) * (Y0 - Y1);
	const curve = $derived(
		Array.from({ length: 33 }, (_, i) => MIN + (i * (MAX - MIN)) / 32)
			.map((r, i) => `${i ? 'L' : 'M'} ${x(r).toFixed(1)},${y(monthlyPayment(loan, r)).toFixed(1)}`)
			.join(' ')
	);

	$effect(() => {
		value.payment = payment;
		value.buyingPower = buyingPower;
	});
</script>

<Scene
	label="As the rate rises, the payment climbs and the house you can afford shrinks."
	stats={[
		{ label: 'Rate', value: `${Number(value.rate).toFixed(2)}%` },
		{ label: `Payment on ${money(loan)}`, value: money(payment) },
		{ label: `${money(budget)}/mo buys`, value: money(buyingPower) }
	]}
>
	<svg viewBox="0 0 320 200">
		<g class="house" style:scale={houseScale}>
			<path d="M 70,96 L 112,62 L 154,96" class="roof" transform="translate(-42 40)" />
			<rect x="40" y="136" width="60" height="44" class="walls" />
			<rect x="62" y="152" width="16" height="28" class="door" />
		</g>
		<line x1={X0} x2={X1} y1={Y0} y2={Y0} class="axis" />
		<line x1={X0} x2={X0} y1={Y1 - 10} y2={Y0} class="axis" />
		<path d={curve} class="curve" />
		<line x1={x(value.rate)} x2={x(value.rate)} y1={Y0} y2={y(payment)} class="guide" />
		<circle cx={x(value.rate)} cy={y(payment)} r="7" class="dot" />
		<text x={X0} y="196" class="tag" font-size="11">{MIN}%</text>
		<text x={X1} y="196" text-anchor="end" class="tag" font-size="11">{MAX}%</text>
		<text x={X0 + 6} y={Y1 - 2} class="tag" font-size="11">Monthly payment</text>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Mortgage rate"
				bind:value={value.rate}
				min={MIN}
				max={MAX}
				step={0.25}
				format={(v) => `${Number(v).toFixed(2)}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.house {
		transform-box: view-box;
		transform-origin: 70px 180px;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.roof {
		fill: var(--rt-ink);
		stroke: var(--rt-ink);
		stroke-width: 4;
		stroke-linejoin: round;
	}
	.walls {
		fill: var(--rt-paper);
		stroke: var(--rt-ink-2);
		stroke-width: 2;
	}
	.door {
		fill: var(--rt-blue);
	}
	.axis {
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.curve {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 3;
	}
	.guide {
		stroke: var(--rt-ink-2);
		stroke-dasharray: 3 3;
	}
	.dot {
		fill: var(--rt-paper);
		stroke: var(--rt-blue);
		stroke-width: 3;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.house {
			transition: none;
		}
	}
</style>
