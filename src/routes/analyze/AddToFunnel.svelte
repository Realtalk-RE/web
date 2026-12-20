<script>
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { recordResult } from '#lib/calculators/pastResults.js';
	import { getDeal, trackResult } from '#lib/vault/deals.js';

	let { calculator, values, title = '' } = $props();

	let added = $state(false);
	const fromDeal = $derived.by(() => {
		const id = browser ? page.url.searchParams.get('deal') : null;
		return id ? getDeal(id) : null;
	});
	const ran = $derived.by(() => {
		try {
			const summary = calculator.run(values);
			return Number.isFinite(summary?.value);
		} catch {
			return false;
		}
	});

	$effect(() => {
		JSON.stringify(values);
		added = false;
	});

	function add() {
		const [entry] = recordResult(calculator, values, title);
		if (!entry) return;
		trackResult(entry);
		added = true;
	}
</script>

{#if browser && ran && !fromDeal}
	<section class="add-funnel" aria-label="Deal funnel">
		{#if added}
			<Button variant="primary" size="large" href="/deals/stage/watch"
				><Icon name="arrow-right" size={20} /> See it in your deal funnel</Button
			>
		{:else}
			<Button variant="primary" size="large" onclick={add}
				><Icon name="plus" size={20} /> Add to deal funnel</Button
			>
		{/if}
		<span class="add-funnel__text">
			{#if added}
				<b>Added to your Watchlist.</b>
				<span>Track it through Analyze, Offer and Escrow in the deal funnel.</span>
			{:else}
				<b>Want to keep tracking this deal?</b>
				<span>Add it to the Watchlist in your deal funnel.</span>
			{/if}
		</span>
		<img
			class="add-funnel__logo"
			src="/brand/real-talk-cartoon.png"
			alt="Real Talk Real Estate"
			width="720"
			height="240"
		/>
	</section>
{/if}

<style>
	.add-funnel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		border: 2px solid var(--rt-blue);
		border-radius: var(--rt-radius-well);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}
	.add-funnel__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 12rem;
	}
	.add-funnel__text b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.add-funnel__text span {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.add-funnel__logo {
		width: auto;
		height: var(--rt-space-8);
		flex-shrink: 0;
	}
</style>
