<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import DealRow from '#lib/components/DealRow/DealRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import AddPropertySheet from '#lib/vault/AddPropertySheet.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
	import { canSave, SIGN_UP_HREF } from '#lib/calculators/savedProperties.js';
	import { listDeals, onDealChange, trackResult, untrackedResults } from '#lib/vault/deals.js';
	import { factsOf, streetOf, subOf } from '#lib/vault/dealView.js';
	import { reminders, whenText } from '#lib/vault/reminders.svelte.js';
	import { groupHomes, onWatchlist } from '#lib/vault/watchGroups.js';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import WatchRecord from './WatchRecord.svelte';
	import WatchTable from './WatchTable.svelte';

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let mounted = $state(false);
	let adding = $state(false);
	let openId = $state('');
	const DISPLAYS = [
		{ id: 'homes', label: 'Homes' },
		{ id: 'contacts', label: 'Spreadsheet' }
	];
	let display = $state('homes');

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const groups = $derived(groupHomes(deals, reminders.due));
	const linked = $derived(page.url.searchParams.get('home') ?? '');

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	function followUpOf(deal) {
		const [next] = reminders.forDeal(deal.id);
		return next
			? { label: 'Follow up', value: whenText(next.at) }
			: { label: 'Follow up', value: 'Not set', empty: true };
	}

	const factsFor = (deal) => [...factsOf(deal).slice(0, 2), followUpOf(deal)];

	function track(result) {
		trackResult(result);
		refresh();
	}

	onMount(() => {
		refresh();
		const homes = deals.filter(onWatchlist);
		if (homes.length === 1) openId = homes[0].id;
		mounted = true;
		return onDealChange(refresh);
	});

	$effect(() => {
		if (!mounted || !linked) return;
		const deal = listDeals().find(({ id }) => id === linked);
		if (deal && !onWatchlist(deal)) {
			goto(`/deals/${encodeURIComponent(deal.id)}`, { replaceState: true });
			return;
		}
		if (deal) openId = deal.id;
	});

	function openHome(deal) {
		openId = deal.id;
		display = 'homes';
	}

	function showLinked(node, id) {
		if (id === linked) node.scrollIntoView({ block: 'center' });
	}
</script>

<svelte:head><title>Watchlist · RealTalk</title></svelte:head>

<DealsSheet
	active="watchlist"
	rail={false}
	title="Watchlist"
	intro="Homes you’re watching, who to call and when to follow up."
>
	{#snippet action()}
		<Button
			variant="primary"
			href={member ? undefined : SIGN_UP_HREF}
			onclick={member ? () => (adding = true) : undefined}
			><Icon name="plus" size={18} /> Add a property</Button
		>
	{/snippet}

	{#if mounted && !groups.length}
		<EmptyState
			icon="bookmark"
			title="No homes on your Watchlist yet"
			note="Run the numbers on a house and tap Create deal card, or add a property here."
		>
			{#snippet action()}
				<Button variant="primary" href="/analyze/cash-flow">Run the numbers</Button>
			{/snippet}
		</EmptyState>
	{/if}

	{#if mounted && groups.length}
		<SegmentedControl
			label="Show"
			options={DISPLAYS}
			active={display}
			onchange={(next) => (display = next)}
			fit
		/>
	{/if}

	{#if display === 'contacts' && groups.length}
		<WatchTable
			deals={groups.flatMap((group) => group.deals)}
			onopen={openHome}
			onchange={refresh}
		/>
	{/if}

	{#each mounted && display === 'homes' ? groups : [] as group (group.id)}
		<section class="watchlist__group" aria-labelledby="watchlist-{group.id}">
			<h2 id="watchlist-{group.id}">
				{group.label} <span>{group.deals.length}</span>
			</h2>
			{#each group.deals as deal (deal.id)}
				<div use:showLinked={deal.id}>
					<DealRow
						level={3}
						title={streetOf(deal)}
						sub={subOf(deal)}
						image={deal.image}
						facts={factsFor(deal)}
						open={openId === deal.id}
						ontoggle={() => (openId = openId === deal.id ? '' : deal.id)}
					>
						<WatchRecord {deal} />
					</DealRow>
				</div>
			{/each}
		</section>
	{/each}

	{#if mounted && recent.length}
		<section class="watchlist__group" aria-labelledby="watchlist-recent">
			<h2 id="watchlist-recent">Numbers you ran but didn’t save</h2>
			{#each recent as result (result.at)}
				<div class="watchlist__recent">
					<span><b>{result.title || result.name}</b> · {result.value}</span>
					<Button variant="tint" size="compact" onclick={() => track(result)}
						>Add to Watchlist</Button
					>
				</div>
			{/each}
		</section>
	{/if}
</DealsSheet>

<AddPropertySheet bind:open={adding} onadded={refresh} />

<style>
	.watchlist__group {
		display: flex;
		flex-direction: column;
	}
	.watchlist__group h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.watchlist__group h2 span {
		color: var(--rt-ink-2);
		font-weight: var(--rt-weight-regular);
	}
	.watchlist__recent {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
</style>
