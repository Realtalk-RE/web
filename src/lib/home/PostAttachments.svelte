<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import BeforeAfterPost from '#lib/forums/BeforeAfterPost.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import { calcReceipt, propertyEmbed } from '#lib/forums/embeds.js';

	let { post } = $props();
</script>

<div class="post-attachments">
	{#if post.poll}
		<PostPoll
			options={post.poll.options}
			myVote={post.poll.myVote}
			closed={post.poll.closed}
			endsLabel=""
		/>
	{/if}
	{#if post.embed?.kind === 'property'}
		<PropertyCard {...propertyEmbed(post)} />
	{:else if post.embed?.kind === 'before_after'}
		<BeforeAfterPost photos={post.embed.photos} />
	{:else if post.embed?.kind === 'calculation'}
		{#if post.embed.calculation?.deal_address}
			<SharedDealCard calculation={post.embed.calculation} createdAt={post.createdAt} />
		{:else}
			<ReceiptPrinter animate={false} label="Shared calculation">
				<CalculatorReceipt {...calcReceipt(post.embed.calculation, post.createdAt)} />
			</ReceiptPrinter>
		{/if}
	{/if}
</div>

<style>
	.post-attachments {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		container-type: inline-size;
	}
	@container (max-width: 22rem) {
		.post-attachments :global(.rt-property-card__stats) {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--rt-space-2);
		}
		.post-attachments :global(.rt-property-card__stat) {
			flex-direction: row;
			justify-content: space-between;
			align-items: center;
			gap: var(--rt-space-2);
			padding: 0;
		}
		.post-attachments :global(.rt-property-card__stat + .rt-property-card__stat) {
			border-left: 0;
		}
	}
</style>
