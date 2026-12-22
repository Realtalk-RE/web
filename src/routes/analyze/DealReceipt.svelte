<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { calculationHref } from '#lib/calculators/reviewDeal.js';
	import { isSaved, saveDeal, savedHref } from './dealSave.svelte.js';

	let {
		calculator,
		values,
		title = '',
		runs = 0,
		waiting = false,
		label = 'Create deal card',
		onsave
	} = $props();

	let stage = $state('processing');
	let popped = $state(false);
	let pending = $state(false);
	let unrolled = $state(false);

	$effect.pre(() => {
		if (!runs) return;
		stage = 'processing';
		unrolled = false;
		pending = true;
	});

	$effect(() => {
		if (!pending || waiting) return;
		pending = false;
		stage = 'processing';
		popped = true;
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
	const receiptProps = $derived(
		printed && {
			receipt: printed.receipt,
			summary: printed.summary,
			heading: calculator.name,
			title: `${calculator.name} receipt`,
			place: title,
			date: today,
			run: `Run ${Math.max(1, runs)}`,
			sourcesLabel: 'Run it yourself',
			sourcesHref: calculationHref({ calculator: calculator.id, ...values })
		}
	);
</script>

{#snippet actions()}
	<div class="deal-receipt__actions">
		{#if saved}
			<Button variant="primary" size="large" href={savedHref()}
				><Icon name="arrow-right" size={20} /> See your deal card</Button
			>
			<span>Saved to your Deal funnel with this receipt.</span>
		{:else}
			<Button
				variant="primary"
				size="large"
				onclick={() => (onsave ? onsave() : saveDeal(calculator, values, title))}
				><Icon name="plus" size={20} /> {label}</Button
			>
			<span>Saves a deal card for {title || 'this property'} with this receipt attached.</span>
		{/if}
	</div>
{/snippet}

{#if printed}
	<Sheet bind:open={popped} placement="center" label="Deal receipt">
		<div class="deal-receipt__pop">
			<SheetHeader title="Your deal receipt" onclose={() => (popped = false)} />
			{#if popped}
				<ReceiptPrinter
					bind:stage
					label="Deal receipt"
					labels={{ complete: 'Deal receipt printed' }}
				>
					<CalculatorReceipt {...receiptProps} />
				</ReceiptPrinter>
				{#if stage === 'complete'}{@render actions()}{/if}
			{/if}
		</div>
	</Sheet>

	{#if !popped && !pending}
		<section class="deal-receipt" aria-label="Deal receipt">
			<div class="deal-receipt__roll">
				<span class="deal-receipt__spool" aria-hidden="true"></span>
				<span class="deal-receipt__label">
					<b>{calculator.name} receipt</b>
					<span>{title ? `${title} · ` : ''}{today}</span>
				</span>
				<Button
					variant="tint"
					size="compact"
					aria-expanded={unrolled}
					onclick={() => (unrolled = !unrolled)}
					><span class="deal-receipt__chev" class:deal-receipt__chev--up={unrolled}
						><Icon name="chevron-down" size={16} /></span
					>
					{unrolled ? 'Roll it up' : 'Unroll receipt'}</Button
				>
			</div>
			<div class="deal-receipt__paper" class:deal-receipt__paper--open={unrolled}>
				<div class="deal-receipt__inner">
					<ReceiptPrinter animate={false} label="Deal receipt">
						<CalculatorReceipt {...receiptProps} />
					</ReceiptPrinter>
					{@render actions()}
				</div>
			</div>
		</section>
	{/if}
{/if}

<style>
	.deal-receipt {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		min-width: min(100%, 16rem);
	}
	.deal-receipt__roll {
		position: relative;
		z-index: var(--rt-z-raised);
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		width: 100%;
		max-width: 26rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: linear-gradient(
			var(--rt-paper),
			color-mix(in srgb, var(--rt-ink) 6%, var(--rt-paper)) 55%,
			color-mix(in srgb, var(--rt-ink) 14%, var(--rt-paper))
		);
		box-shadow:
			inset 0 0 0 1px var(--rt-line),
			var(--rt-shadow-lift);
	}
	.deal-receipt__spool {
		flex: none;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		border-radius: 50%;
		background: radial-gradient(
			circle,
			var(--rt-ink-2) 0 22%,
			var(--rt-paper) 24% 58%,
			color-mix(in srgb, var(--rt-ink) 18%, var(--rt-paper)) 60%
		);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.deal-receipt__label {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal-receipt__label b {
		color: var(--rt-ink);
	}
	.deal-receipt__label span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.deal-receipt__chev {
		display: inline-flex;
		transition: rotate var(--rt-motion) var(--rt-motion-ease);
	}
	.deal-receipt__chev--up {
		rotate: 180deg;
	}
	.deal-receipt__paper {
		display: grid;
		grid-template-rows: 0fr;
		width: 100%;
		max-width: 24rem;
		transition: grid-template-rows var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.deal-receipt__paper--open {
		grid-template-rows: 1fr;
	}
	.deal-receipt__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		min-height: 0;
		overflow: hidden;
	}
	.deal-receipt__paper--open .deal-receipt__inner {
		padding-top: var(--rt-space-2);
	}
	.deal-receipt__inner :global(.rt-receipt-printer__machine) {
		display: none;
	}
	.deal-receipt__pop {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		max-height: 88dvh;
		overflow-y: auto;
	}
	.deal-receipt__pop :global(.rt-receipt-printer) {
		width: 100%;
		max-width: 24rem;
	}
	.deal-receipt__actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-2);
		text-align: center;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	@media (prefers-reduced-motion: reduce) {
		.deal-receipt__paper {
			transition: none;
		}
	}
</style>
