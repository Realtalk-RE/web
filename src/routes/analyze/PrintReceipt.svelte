<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { dealReceiptProps, receiptDay } from './dealReceiptProps.js';

	let { calculator, values, title = '', runs = 0 } = $props();

	let printing = $state(false);
	const receipt = $derived(
		printing ? dealReceiptProps({ calculator, values, title, runs, date: receiptDay() }) : null
	);

	async function print() {
		printing = true;
		await tick();
		if (receipt) window.print();
		else printing = false;
	}

	function onPage(node) {
		document.body.append(node);
		return () => node.remove();
	}
</script>

<svelte:window onafterprint={() => (printing = false)} />

<Button variant="tint" size="small" onclick={print}
	><Icon name="receipt" size={16} /> Print deal receipt</Button
>

{#if receipt}
	<div class="print-receipt" {@attach onPage}>
		<CalculatorReceipt {...receipt} />
	</div>
{/if}

<style>
	.print-receipt {
		display: none;
	}
	@media print {
		:global(body:has(> .print-receipt) > :not(.print-receipt)) {
			display: none !important;
		}
		.print-receipt {
			display: block;
			max-width: 24rem;
			margin-inline: auto;
		}
		.print-receipt,
		.print-receipt :global(*) {
			visibility: visible;
		}
	}
</style>
