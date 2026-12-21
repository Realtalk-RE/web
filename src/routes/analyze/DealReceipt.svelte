<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { calculationHref } from '#lib/calculators/reviewDeal.js';
	import { isSaved, saveDeal } from './dealSave.svelte.js';

	let { calculator, values, title = '', runs = 0 } = $props();

	let stage = $state('processing');

	$effect.pre(() => {
		void runs;
		stage = 'processing';
	});
	const today = new Date().toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});

	const printed = $derived.by(() => {
		try {
			const filledValues = {
				...Object.fromEntries(calculator.steps.map((s) => [s.key, ''])),
				...values
			};
			const summary = calculator.run(filledValues);
			if (!Number.isFinite(summary?.value)) return null;
			return { receipt: calculator.receipt(filledValues), summary };
		} catch {
			return null;
		}
	});
	const saved = $derived(isSaved(calculator, values));
</script>

{#if printed}
	<section class="deal-receipt" aria-label="Deal receipt">
		{#key runs}
			<ReceiptPrinter bind:stage label="Deal receipt" labels={{ complete: 'Deal receipt printed' }}>
				<CalculatorReceipt
					receipt={printed.receipt}
					summary={printed.summary}
					heading={calculator.name}
					title="{calculator.name} receipt"
					place={title}
					date={today}
					run="Run {Math.max(1, runs)}"
					sourcesLabel="Run it yourself"
					sourcesHref={calculationHref({ calculator: calculator.id, ...values })}
				/>
			</ReceiptPrinter>
		{/key}
		{#if stage === 'complete'}
			<div class="deal-receipt__actions">
				{#if saved}
					<Button variant="primary" size="large" href="/deals/stage/watch"
						><Icon name="arrow-right" size={20} /> See your deal card</Button
					>
					<span>Saved to your Watchlist with this receipt.</span>
				{:else}
					<Button variant="primary" size="large" onclick={() => saveDeal(calculator, values, title)}
						><Icon name="plus" size={20} /> Create deal card</Button
					>
					<span
						>Saves a deal card for {title || 'this property'} to your Watchlist, with this receipt attached.</span
					>
				{/if}
			</div>
		{/if}
	</section>
{/if}

<style>
	.deal-receipt {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		width: 100%;
	}
	.deal-receipt :global(.rt-receipt-printer) {
		width: 100%;
		max-width: 26rem;
	}
	.deal-receipt__actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		text-align: center;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
