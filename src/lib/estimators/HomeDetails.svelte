<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SheetFrame from './SheetFrame.svelte';
	import { TYPES, money } from './estimate.js';
	import { homeFacts, homeName } from './homes.js';

	let { home, onclose, onestimate, onremove } = $props();

	const dateOf = (at) =>
		new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
	const cashFlowHref = $derived.by(() => {
		const { rent, value } = home.estimates;
		if (!rent && !value) return '';
		const query = new URLSearchParams({ sqft: String(home.sqft), beds: String(home.beds) });
		if (rent) query.set('rent', String(rent.amount));
		if (value) query.set('price', String(value.amount));
		return `/analyze/cash-flow?${query}`;
	});
</script>

<SheetFrame title={homeName(home)} {onclose}>
	<p class="details__facts">{homeFacts(home)}</p>
	<div>
		{#each TYPES as { id, label, unit, icon }, i (id)}
			{@const estimate = home.estimates[id]}
			<ListRow
				title={label}
				sub={estimate
					? `${money(estimate.amount)} ${unit} · ${dateOf(estimate.at)}`
					: 'Not estimated yet'}
				divider={i < TYPES.length - 1}
				onclick={() => onestimate(id)}
			>
				{#snippet leading()}<Icon name={icon} size={20} />{/snippet}
				{#snippet trailing()}<span class="details__action">{estimate ? 'Redo' : '+ Add'}</span
					>{/snippet}
			</ListRow>
		{/each}
	</div>
	<div class="details__foot">
		{#if cashFlowHref}
			<Button variant="tint" size="small" href={cashFlowHref}>Run cash flow</Button>
		{/if}
		<Button variant="outline" size="small" onclick={onremove}>Remove home</Button>
	</div>
</SheetFrame>

<style>
	.details__facts {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.details__action {
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.details__foot {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
