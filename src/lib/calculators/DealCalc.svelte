<script>
	import { goto } from '$app/navigation';
	import CalcCard from '#lib/components/CalcCard/CalcCard.svelte';
	import CalcRows from '#lib/components/CalcRows/CalcRows.svelte';
	import CalcTray from '#lib/components/CalcTray/CalcTray.svelte';
	import { findCalculator, prefillHref } from './index.js';
	import { rentToPriceCalculator } from './rentToPrice.js';
	import { CASH_FLOW_METHODS, cashFlowHref } from '../../routes/analyze/cashFlowHref.js';

	let { property } = $props();

	const TRAY = [
		{ id: 'cash-flow', name: 'Cash flow' },
		{ id: 'brrrr', name: 'BRRRR' },
		{ id: 'flip', name: 'Flip' },
		{ id: 'max-offer', name: 'Max offer' },
		{ id: 'dscr', name: 'DSCR' },
		{ id: 'afford', name: 'Afford' }
	];

	const tiles = TRAY.map(({ id, name }) => ({
		id,
		name,
		icon: findCalculator(CASH_FLOW_METHODS.has(id) ? 'cash-flow' : id)?.icon ?? 'calculator'
	}));

	const money = (n) => `$${Math.round(n).toLocaleString()}`;

	const summary = $derived(
		property.rent && property.price
			? rentToPriceCalculator.run({ price: property.price, rent: property.rent })
			: null
	);

	const rows = $derived(
		summary
			? summary.rows.map((row) => ({ name: row.label, amount: `${money(row.amount)} /mo` }))
			: []
	);

	function open(id) {
		const calculator = findCalculator(CASH_FLOW_METHODS.has(id) ? 'cash-flow' : id);
		if (!calculator) return;
		const href = prefillHref(calculator, property);
		if (!CASH_FLOW_METHODS.has(id)) {
			goto(href);
			return;
		}
		const search = href.includes('?') ? href.slice(href.indexOf('?') + 1) : '';
		goto(cashFlowHref(id, search));
	}
</script>

<div class="deal-calc">
	{#if summary}
		<CalcCard
			label="Rent-to-price"
			value="{summary.value}%"
			chip={summary.up ? 'Passes the 1% rule' : 'Under the 1% rule'}
			chipTone={summary.up ? 'up' : 'flat'}
			note="From the listing price and rent estimate"
		>
			<CalcRows {rows} />
		</CalcCard>
	{/if}
	<CalcCard label="Run this deal" note="Each one opens with the price and rent filled in.">
		<CalcTray {tiles} onpick={open} />
	</CalcCard>
</div>

<style>
	.deal-calc {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
</style>
