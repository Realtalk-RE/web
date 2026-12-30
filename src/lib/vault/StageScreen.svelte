<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealRow from '#lib/components/DealRow/DealRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import StepTrack from '#lib/components/StepTrack/StepTrack.svelte';
	import DealFrame from './DealFrame.svelte';
	import NextPanel from './NextPanel.svelte';
	import { closeDeal } from './closeDeal.js';
	import { factsOf, streetOf, subOf, trackOf } from './dealView.js';
	import {
		BOARD,
		MENU_STAGES,
		NEXT_STAGE,
		listDeals,
		markOf,
		onDealChange,
		removeDeal,
		setCheck,
		setStage,
		setSubDone,
		stageOfMark
	} from './deals.js';
	import { reminders } from './reminders.svelte.js';

	let { stage } = $props();

	const ctx = useClerkContext();
	let deals = $state([]);
	let loaded = $state(false);
	let openId = $state('');
	let closing = $state(false);
	let address = $state('');

	const labelOf = (id) => BOARD.find((s) => s.id === id)?.label ?? '';
	const inStage = (id) => deals.filter((deal) => deal.stage === id);
	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const rows = $derived(
		inStage(stage).map((deal) => ({ deal, track: trackOf(deal, stage), open: deal.id === openId }))
	);
	const tabs = $derived(
		BOARD.map((s) => ({
			id: s.id,
			mark: markOf(s.id),
			label: s.label,
			count: inStage(s.id).length,
			href: `/deals/stage/${s.id}`
		}))
	);

	function refresh() {
		deals = listDeals();
	}

	onMount(() => {
		refresh();
		openId = inStage(stage)[0]?.id ?? '';
		loaded = true;
		return onDealChange(refresh);
	});

	function finish(deal, step) {
		if (step.custom) setSubDone(deal.id, step.id, true);
		else setCheck(deal.id, step.id, true);
	}

	async function close(deal) {
		closing = true;
		await closeDeal(deal, ctx.auth.userId);
		goto('/me/profile?tab=doors');
	}

	function runNumbers(event) {
		event.preventDefault();
		const typed = address.trim();
		if (typed) goto(`/analyze/cash-flow?${new URLSearchParams({ address: typed, picked: '1' })}`);
	}
</script>

<DealFrame stages={tabs} active={stage} label="Deal stages">
	<h1 class="stage__title">{labelOf(stage)}</h1>
	{#each rows as { deal, track, open } (deal.id)}
		<DealRow
			title={streetOf(deal)}
			sub={subOf(deal)}
			image={deal.image}
			facts={factsOf(deal, reminders.forDeal(deal.id))}
			{open}
			ontoggle={() => (openId = open ? '' : deal.id)}
		>
			<div class="stage__more">
				<div class="stage__line">
					<span>{track.summary || 'Saved to your Watchlist'}</span>
					<StageMenu
						stages={MENU_STAGES}
						value={markOf(stage)}
						onchange={(mark) => setStage(deal.id, stageOfMark(mark))}
						removeLabel="Pass"
						onremove={() => removeDeal(deal.id)}
					/>
				</div>
				{#if track.steps.length}
					<StepTrack steps={track.steps} label="Steps in {labelOf(stage)}" />
				{/if}
				<NextPanel
					title={stage === 'watch'
						? 'Next: Start analyzing'
						: track.next
							? `Next: ${track.next.title}`
							: `${labelOf(stage)} is done`}
					note={stage === 'watch'
						? 'Run the numbers and decide if it’s worth an offer.'
						: track.next
							? track.next.note
							: stage === 'prep'
								? 'Add it to My doors to keep its rent, loan and value with the rest.'
								: `Every step is done. Move it on to ${labelOf(NEXT_STAGE[stage])}.`}
				>
					{#snippet actions()}
						<Button
							variant="outline"
							size="compact"
							shape="squircle"
							href={dealHref(deal)}
							data-sveltekit-reset="false">See everything</Button
						>
						{#if stage === 'prep' && (!track.next || track.next.close)}
							<Button size="compact" shape="squircle" disabled={closing} onclick={() => close(deal)}
								>Add it to your vault</Button
							>
						{:else if track.next}
							<Button size="compact" shape="squircle" onclick={() => finish(deal, track.next)}
								>Mark step done</Button
							>
						{:else}
							<Button
								size="compact"
								shape="squircle"
								onclick={() => setStage(deal.id, NEXT_STAGE[stage])}
								>Move to {labelOf(NEXT_STAGE[stage])}</Button
							>
						{/if}
					{/snippet}
				</NextPanel>
			</div>
		</DealRow>
	{/each}

	{#if loaded && !rows.length}
		<EmptyState
			icon="briefcase"
			title="No deals in {labelOf(stage)} yet"
			note={stage === 'watch'
				? 'Save a home you like and it shows up here.'
				: 'Move a deal here from its stage menu, or drag it on the board.'}
		>
			{#snippet action()}
				{#if stage === 'watch'}<Button href="/watchlist">Add a home</Button>
				{:else}<Button href="/deals" data-sveltekit-reset="false">Open the board</Button>{/if}
			{/snippet}
		</EmptyState>
	{/if}

	{#if stage === 'analyze'}
		<form class="stage__address" onsubmit={runNumbers}>
			<Input
				label="Run the numbers on another house"
				placeholder="123 Main St, City, ST"
				autocomplete="street-address"
				bind:value={address}
			/>
			<Button variant="tertiary" type="submit" disabled={!address.trim()}>Run the numbers</Button>
		</form>
	{/if}
</DealFrame>

<style>
	.stage__title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.stage__more {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		color: var(--rt-ink);
	}
	.stage__more > :global(:last-child) {
		margin-top: var(--rt-space-2);
	}
	.stage__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		color: var(--rt-ink-2);
	}
	.stage__address {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--rt-space-3);
		max-width: var(--rt-width-read);
		padding-top: var(--rt-space-6);
	}
	.stage__address > :global(:first-child) {
		flex: 1 1 16rem;
	}
</style>
