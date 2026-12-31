<script>
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { calcReceipt } from '#lib/forums/embeds.js';
	import DealSnapshot from './DealSnapshot.svelte';
	import { dealFacts } from './dealFacts.js';
	import { cardHref, readCard } from './dealCard.js';
	import { withoutDeal } from '#lib/forums/dealEmbed.js';

	let {
		calculation,
		createdAt = '',
		shareable = true,
		hideAddress = false,
		receiptOpen = $bindable(false)
	} = $props();

	const card = $derived(readCard(calculation));
	const facts = $derived(dealFacts(card.calculator, card.values));
	const receipt = $derived(receiptOpen ? calcReceipt(calculation, createdAt) : null);
	let note = $state('');

	async function share() {
		const url = new URL(
			cardHref(hideAddress ? withoutDeal(calculation) : calculation),
			window.location.origin
		).href;
		const title = (!hideAddress && card.address) || `${card.calculator.name} deal`;
		try {
			if (navigator.share) {
				await navigator.share({ title, text: `${title} on RealTalk`, url });
				return;
			}
			await navigator.clipboard.writeText(url);
			note = 'Link copied. Paste it in a text, email or post.';
		} catch (err) {
			if (err?.name !== 'AbortError') note = 'We couldn’t share that. Try again.';
		}
	}
</script>

<div class="shared-card">
	<DealSnapshot
		address={card.address}
		image={card.photo}
		strategy={card.calculator.name}
		{facts}
		receiptLabel={receiptOpen ? 'Hide receipt' : 'Show receipt'}
		onreceipt={() => (receiptOpen = !receiptOpen)}
		onshare={shareable ? share : undefined}
	/>
	{#if note}<span class="shared-card__note" role="status">{note}</span>{/if}
	{#if receipt}
		<div class="shared-card__receipt">
			<ReceiptPrinter animate={false} label="Deal receipt">
				<CalculatorReceipt {...receipt} />
			</ReceiptPrinter>
		</div>
	{/if}
</div>

<style>
	.shared-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.shared-card__note {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.shared-card__receipt {
		width: 100%;
		max-width: 22rem;
	}
</style>
