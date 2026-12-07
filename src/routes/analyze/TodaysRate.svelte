<script>
	import Button from '#lib/components/Button/Button.svelte';
	import { LENDING_NOTICE } from '#lib/companies.js';
	import { RATE_TYPES, loadRates, pct, rateTypeFor } from '#lib/rates/rates.js';

	/**
	 * Today's One Brokerage rate for this calculator. Fills an empty rate box once, and offers
	 * to put it back after the member types their own. Renders nothing until rates exist.
	 */
	let { calculator, values = $bindable() } = $props();

	let today = $state(null);
	let filled = false;

	const type = $derived(rateTypeFor(calculator.id));
	const label = $derived(RATE_TYPES.find((t) => t.id === type)?.label ?? '');
	const hasRate = $derived(calculator.steps.some((s) => s.key === 'rate'));
	const rateText = $derived(today ? String(today.rate) : '');

	$effect(() => {
		if (!hasRate) return;
		loadRates().then((r) => (today = r?.rates.find((x) => x.id === type) ?? null));
	});

	$effect(() => {
		if (!today || filled) return;
		filled = true;
		if (!values.rate) values = { ...values, rate: rateText };
	});

	const reset = () => (values = { ...values, rate: rateText });
</script>

{#if hasRate && today}
	<aside class="today-rate">
		<span>
			<b>Today’s One Brokerage {label} rate: {pct(today.rate)}</b>
			<small>{LENDING_NOTICE}</small>
		</span>
		{#if values.rate !== rateText}
			<Button variant="tint" size="compact" onclick={reset}>Use today’s rate</Button>
		{/if}
	</aside>
{/if}

<style>
	.today-rate {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.today-rate small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
