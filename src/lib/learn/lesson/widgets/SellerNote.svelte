<script>
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money, monthlyPayment } from '../format.js';

	let { value = $bindable({}), locked = false, price = 300000, years = 30 } = $props();

	value.down ??= 10;
	value.rate ??= 6;

	const loan = $derived(price * (1 - value.down / 100));
	const payment = $derived(monthlyPayment(loan, value.rate, years));
	const interest = $derived(payment * years * 12 - loan);

	$effect(() => {
		value.payment = payment;
	});
</script>

<Scene
	label="You sell the house and become the bank: the buyer pays you each month."
	stats={[
		{ label: 'Buyer puts down', value: money(price - loan) },
		{ label: 'You get each month', value: money(payment), tone: 'up' },
		{ label: 'Interest you earn', value: money(interest) }
	]}
>
	<svg viewBox="0 0 320 120">
		<g transform="translate(24 30)">
			<path d="M 0,26 L 26,4 L 52,26 Z" class="roof" />
			<rect x="6" y="26" width="40" height="30" class="wall" />
			<text x="26" y="76" text-anchor="middle" class="tag" font-size="11">Buyer</text>
		</g>
		<path d="M 92,58 L 228,58" class="flow" style:animation-duration="{2400 / value.rate}ms" />
		<text x="160" y="46" text-anchor="middle" class="tag" font-size="11"
			>{money(payment)} a month</text
		>
		<g transform="translate(244 30)">
			<rect x="0" y="10" width="52" height="46" rx="6" class="bank" />
			<path d="M 0,10 L 26,0 L 52,10 Z" class="bank" />
			<text x="26" y="76" text-anchor="middle" class="tag" font-size="11">You</text>
		</g>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Buyer’s down payment"
				bind:value={value.down}
				min={5}
				max={30}
				format={(v) => `${v}%`}
			/>
			<Knob
				label="Interest rate you charge"
				bind:value={value.rate}
				min={4}
				max={10}
				step={0.5}
				format={(v) => `${v}%`}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.roof {
		fill: var(--rt-blue);
	}
	.wall {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 1.5;
	}
	.bank {
		fill: var(--rt-up);
	}
	.flow {
		stroke: var(--rt-gold-3);
		stroke-width: 6;
		stroke-linecap: round;
		stroke-dasharray: 2 14;
		fill: none;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		.flow {
			animation: coins linear infinite;
		}
	}
	@keyframes coins {
		to {
			stroke-dashoffset: -32;
		}
	}
</style>
