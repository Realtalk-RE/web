<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
	import ReminderList from '#lib/vault/ReminderList.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		canSave,
		saveProperty,
		SIGN_UP_HREF,
		tidyAddress
	} from '#lib/calculators/savedProperties.js';
	import { listDeals, onDealChange, trackResult, untrackedResults } from '#lib/vault/deals.js';
	import TrackRecord from './TrackRecord.svelte';
	import WatchTable from './WatchTable.svelte';

	const FILTERS = [
		{ id: 'all', label: 'All', stages: ['watch', 'analyze', 'offer', 'escrow'] },
		{ id: 'watch', label: 'Watch', stages: ['watch', 'analyze'] },
		{ id: 'offer', label: 'Offers', stages: ['offer'] },
		{ id: 'escrow', label: 'Escrow', stages: ['escrow'] }
	];

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let mounted = $state(false);
	let adding = $state(false);
	let filter = $state('all');
	let openId = $state('');

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const counted = (f) => deals.filter((d) => f.stages.includes(d.stage)).length;
	const options = $derived(FILTERS.map((f) => ({ id: f.id, label: `${f.label} · ${counted(f)}` })));
	const shown = $derived(
		deals.filter((d) => FILTERS.find((f) => f.id === filter).stages.includes(d.stage))
	);

	const opened = $derived(deals.find((d) => d.id === openId) ?? null);
	const closeDetails = () => (openId = '');

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	function fullAddress(found) {
		const region = [found.state, found.zipCode].filter(Boolean).join(' ');
		return tidyAddress(
			[found.address || found.title, found.city, region].filter(Boolean).join(', ')
		);
	}

	function addProperty(found) {
		saveProperty({
			address: fullAddress(found),
			price: found.price ? String(found.price) : '',
			rent: found.rentEstimate ? String(found.rentEstimate) : '',
			image: found.imageUrl ?? '',
			details: {
				bedrooms: found.bedrooms,
				bathrooms: found.bathrooms,
				squareFeet: found.squareFeet,
				propertyType: found.propertyType
			}
		});
		adding = false;
		refresh();
	}

	onMount(() => {
		mounted = true;
		refresh();
		return onDealChange(refresh);
	});
</script>

<svelte:head><title>Watchlist · RealTalk</title></svelte:head>

<DealsSheet
	active="watchlist"
	rail={false}
	title="Watchlist"
	intro="Every house you’re working, who to call about it, and when to follow up."
	ruled={false}
>
	{#snippet action()}
		<Button
			variant="primary"
			href={member ? undefined : SIGN_UP_HREF}
			onclick={member ? () => (adding = true) : undefined}
			><Icon name="plus" size={18} /> Add a property</Button
		>
	{/snippet}
	<div class="track">
		<ReminderList heading="Follow-ups" limit={5} />

		{#if mounted && deals.length}
			<SegmentedControl
				size="small"
				label="Show"
				{options}
				active={filter}
				onchange={(next) => (filter = next)}
			/>
			{#if shown.length}
				<div class="track__table rt-bleed rt-bleed--flush">
					<WatchTable deals={shown} onopen={(deal) => (openId = deal.id)} onchange={refresh} />
				</div>
			{:else}
				<p class="track__note">Nothing here yet.</p>
			{/if}
		{:else if mounted}
			<EmptyState
				icon="bookmark"
				title="Nothing on your Watchlist yet"
				note="Run the numbers on a house and tap Create deal card, or add a property here."
			>
				{#snippet action()}
					<Button variant="primary" href="/analyze/cash-flow">Run the numbers</Button>
				{/snippet}
			</EmptyState>
		{/if}

		{#if mounted && recent.length}
			<section class="track__recent" aria-label="Recent numbers">
				<h2>Numbers you ran but didn’t save</h2>
				{#each recent as result (result.at)}
					<div class="track__recent-row">
						<span><b>{result.title || result.name}</b> · {result.value}</span>
						<Button
							variant="tint"
							size="compact"
							onclick={() => {
								trackResult(result);
								refresh();
							}}>Add to Watchlist</Button
						>
					</div>
				{/each}
			</section>
		{/if}
	</div>
</DealsSheet>

<Sheet open={!!opened} placement="center" label="House details" onclose={closeDetails}>
	{#if opened}
		<div class="track__dialog">
			<SheetHeader title={opened.title} onclose={closeDetails} />
			{#key opened.id}<TrackRecord deal={opened} onchange={refresh} />{/key}
		</div>
	{/if}
</Sheet>

<Sheet bind:open={adding} placement="center" label="Add a property">
	<div class="track__dialog">
		<SheetHeader title="Add a property" onclose={() => (adding = false)} />
		<AddPropertyForm
			plain
			cancelLabel="Cancel"
			onlookup={lookupProperty}
			onsave={addProperty}
			oncancel={() => (adding = false)}
		/>
	</div>
</Sheet>

<style>
	.track {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
	}
	@media (min-width: 768px) {
		.track__table {
			--rt-bleed: 0px;
		}
	}
	.track__note {
		color: var(--rt-ink-2);
	}
	.track__recent {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-4);
	}
	.track__recent h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.track__recent-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.track__dialog {
		padding: var(--rt-space-5);
	}
</style>
