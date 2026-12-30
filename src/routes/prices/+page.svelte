<script>
	import Seo from '#lib/Seo.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { signInHref } from '#lib/auth';
	import PageSheet from '#lib/PageSheet.svelte';
	import PriceReport from '#lib/components/PriceReport/PriceReport.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import PriceForm from './PriceForm.svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { listPrices, listZips } from '#lib/landlord/data.js';

	const ctx = useClerkContext();

	let zips = $state([]);
	let zip = $state('');
	let prices = $state([]);
	let source = $state('');
	let pricesFor = $state('');
	let loaded = $state(false);
	let adding = $state(false);
	let thanks = $state('');

	const signedIn = $derived(!!ctx.auth.userId);

	$effect(() => {
		listZips().then((found) => {
			zips = found;
			if (!zip && found.length) zip = found[0].id;
			loaded = true;
		});
	});

	$effect(() => {
		const current = zip;
		if (!current) return;
		listPrices(current).then((report) => {
			if (current !== zip) return;
			prices = report.prices;
			source = report.source;
			pricesFor = current;
		});
	});

	function startAdding() {
		thanks = '';
		adding = true;
	}

	function saved(report) {
		adding = false;
		thanks = `Thanks. Your price for ${report.zip} is in. It shows once three members there have reported that service.`;
	}
</script>

<Seo
	title="What did you pay?"
	description="Real prices investors paid for repairs, services and closing costs."
/>

<PageSheet
	title="What did you pay?"
	intro="Real prices members paid, so you know a fair quote when you hear one."
>
	<div class="prices">
		{#if adding}
			{#if signedIn}
				<PriceForm {zip} oncancel={() => (adding = false)} onsaved={saved} />
			{:else}
				<Card padding="var(--rt-space-5)">
					<div class="prices__signin">
						<h2 class="prices__title">Sign in to add a price</h2>
						<p class="prices__note">Only members can report, so every number here is real.</p>
						<div class="prices__actions">
							<Button variant="ghost" size="compact" onclick={() => (adding = false)}>Cancel</Button
							>
							<Button variant="primary" size="compact" onclick={() => goto(signInHref())}
								>Sign in</Button
							>
						</div>
					</div>
				</Card>
			{/if}
		{/if}

		{#if thanks}
			<p class="prices__note" role="status">{thanks}</p>
		{/if}

		{#if zips.length}
			<PriceReport
				{zips}
				bind:zip
				{prices}
				{source}
				loading={pricesFor !== zip}
				onaction={startAdding}
			/>
		{:else if loaded}
			<p class="prices__note">
				No zip has enough reports to show yet. A price appears once three members have reported it.
			</p>
			{#if !adding}
				<div>
					<Button variant="primary" onclick={startAdding}>Add what you paid</Button>
				</div>
			{/if}
		{:else}
			<SkeletonGroup label="Loading prices"><PriceReport loading /></SkeletonGroup>
		{/if}
	</div>
</PageSheet>

<style>
	.prices {
		display: grid;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-narrow);
	}
	.prices__signin {
		display: grid;
		gap: var(--rt-space-4);
	}
	.prices__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		color: var(--rt-ink);
	}
	.prices__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.prices__actions {
		display: flex;
		justify-content: flex-end;
		gap: var(--rt-space-2);
	}
</style>
