<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Meter from '#lib/components/Meter/Meter.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import {
		BOARD,
		addLink,
		getDeal,
		removeDeal,
		removeLink,
		setImage,
		setNotes,
		setStage
	} from './deals.js';
	import DealSteps from './DealSteps.svelte';
	import { stepGroups } from './steps.js';
	import { syncStatus } from './syncStatus.svelte.js';

	let { id } = $props();

	const NOTES_DELAY_MS = 500;

	let deal = $state(null);
	let loaded = $state(false);
	let linkLabel = $state('');
	let linkUrl = $state('');
	let linkError = $state('');
	let notes = $state('');
	let photoLink = $state('');
	let photoMessage = $state('');
	let finding = $state(false);
	let brokenPhoto = $state('');

	const money = (n) => `$${Math.round(Number(n)).toLocaleString('en-US')}`;

	const facts = $derived(
		deal
			? [
					deal.numbers.price && { label: 'Price', value: money(deal.numbers.price) },
					deal.numbers.down && { label: 'Down payment', value: `${deal.numbers.down}%` },
					deal.numbers.rate && { label: 'Rate', value: `${deal.numbers.rate}%` },
					deal.numbers.rent && { label: 'Expected rent', value: `${money(deal.numbers.rent)}/mo` },
					deal.value && { label: deal.valueLabel, value: deal.value }
				].filter(Boolean)
			: []
	);

	const groups = $derived(deal ? stepGroups(deal) : []);
	const total = $derived(groups.reduce((sum, g) => sum + g.rows.length, 0));
	const finished = $derived(groups.reduce((sum, g) => sum + g.done, 0));

	function refresh() {
		deal = getDeal(id);
	}

	onMount(() => {
		refresh();
		notes = deal?.notes ?? '';
		loaded = true;
	});

	$effect(() => {
		const text = notes;
		if (!deal || text === deal.notes) return;
		const timer = setTimeout(() => {
			setNotes(deal.id, text);
			refresh();
		}, NOTES_DELAY_MS);
		return () => clearTimeout(timer);
	});

	function addResource(event) {
		event.preventDefault();
		if (!addLink(deal.id, linkLabel, linkUrl)) {
			linkError = 'Enter a web address or an email link.';
			return;
		}
		linkLabel = '';
		linkUrl = '';
		linkError = '';
		refresh();
	}

	function dropLink(link) {
		removeLink(deal.id, link.id);
		refresh();
	}

	async function findPhoto() {
		finding = true;
		photoMessage = '';
		const found = await lookupProperty(deal.title).catch(() => null);
		finding = false;
		if (!found?.imageUrl) {
			photoMessage = 'We couldn’t find a photo for this address. Paste a photo link instead.';
			return;
		}
		setImage(deal.id, found.imageUrl);
		refresh();
	}

	function usePhoto(event) {
		event.preventDefault();
		if (!setImage(deal.id, photoLink.trim())) {
			photoMessage = 'Enter a web address that starts with http or https.';
			return;
		}
		photoLink = '';
		photoMessage = '';
		refresh();
	}

	function removePhoto() {
		setImage(deal.id, '');
		photoMessage = '';
		refresh();
	}

	function move(stage) {
		setStage(deal.id, stage);
		refresh();
	}

	function pass() {
		removeDeal(deal.id);
		goto('/deals');
	}
</script>

<svelte:head><title>{deal ? deal.title : 'Deal'} · RealTalk</title></svelte:head>

{#if !loaded}
	<PageSheet title="Deal" ruled={false}></PageSheet>
{:else if !deal}
	<PageSheet title="Deal" ruled={false}>
		<EmptyState
			icon="briefcase"
			title="We can’t find this deal"
			note="It may have been passed on, or saved on another device."
		>
			{#snippet action()}<Button variant="tint" href="/deals">Back to the pipeline</Button
				>{/snippet}
		</EmptyState>
	</PageSheet>
{:else}
	<PageSheet title={deal.title} intro={deal.sub} ruled={false}>
		{#snippet toolbar()}
			<Button variant="ghost" size="compact" href="/deals">
				<Icon name="arrow-left" size={18} />
				All deals
			</Button>
		{/snippet}
		<div class="deal">
			<div class="deal__bar">
				{#if deal.stage === 'vault'}
					<Button variant="tint" size="compact" href="/portfolio"
						>Closed · see it in My doors</Button
					>
				{:else}
					<StageMenu
						stages={BOARD}
						value={deal.stage}
						onchange={move}
						removeLabel="Pass"
						onremove={pass}
					/>
				{/if}
				{#if deal.stage === 'watch'}
					<Button variant="primary" size="compact" onclick={() => move('analyze')}
						>Start analyzing</Button
					>
				{/if}
				<Meter label="{finished} of {total} steps done" />
				<Button variant="tint" size="compact" href={deal.href}>Run the numbers</Button>
				<p class="deal__saved">
					{#if !syncStatus.account}Saved on this device. Sign in to keep your deals on every device.
					{:else if syncStatus.failed}Saved on this device. We’ll keep trying to save it to your
						account.
					{:else}Saved to your account.{/if}
				</p>
			</div>

			<div class="deal__grid">
				<div class="deal__main">
					<section class="deal__section" aria-label="Steps">
						<SectionHead title="Steps" level={2} size="title" />
						<DealSteps {deal} onchange={refresh} />
					</section>
				</div>

				<aside class="deal__side">
					{#if deal.kind === 'property'}
						<section class="deal__section" aria-label="Photo">
							<SectionHead title="Photo" level={2} size="title" />
							<div class="deal__photo">
								{#if deal.image && deal.image !== brokenPhoto}
									<img
										src={deal.image}
										alt="Photo of {deal.title}"
										referrerpolicy="no-referrer"
										onerror={() => (brokenPhoto = deal.image)}
									/>
								{:else}
									<Icon name="home" size={32} />
								{/if}
							</div>
							<div class="deal__actions">
								<Button variant="tint" size="compact" disabled={finding} onclick={findPhoto}>
									{finding ? 'Looking…' : deal.image ? 'Find another photo' : 'Find a photo'}
								</Button>
								{#if deal.image}
									<Button variant="ghost-quiet" size="compact" onclick={removePhoto}>Remove</Button>
								{/if}
							</div>
							<form class="deal__inline" onsubmit={usePhoto}>
								<Input label="Or paste a photo link" bind:value={photoLink} />
								<Button type="submit" variant="tint" size="compact">Use this photo</Button>
							</form>
							{#if photoMessage}<p class="deal__fine" role="status">{photoMessage}</p>{/if}
						</section>
					{/if}

					{#if facts.length}
						<section class="deal__section" aria-label="The numbers">
							<SectionHead title="The numbers" level={2} size="title" />
							<Card><FigureList figures={facts} /></Card>
						</section>
					{/if}

					<section class="deal__section" aria-label="Notes">
						<SectionHead title="Notes" level={2} size="title" />
						<Input kind="multiline" rows={5} label="Notes on this deal" bind:value={notes} />
					</section>

					<section class="deal__section" aria-label="Resources">
						<SectionHead title="Resources" level={2} size="title" />
						{#if deal.links.length}
							<Card>
								{#each deal.links as link (link.id)}
									<ListRow title={link.label} sub={link.href} href={link.href}>
										{#snippet trailing()}
											<Button variant="ghost-quiet" size="compact" onclick={() => dropLink(link)}
												>Remove</Button
											>
										{/snippet}
									</ListRow>
								{/each}
							</Card>
						{/if}
						<form class="deal__inline" onsubmit={addResource}>
							<Input label="Name" bind:value={linkLabel} />
							<Input label="Web address or email" bind:value={linkUrl} error={linkError} />
							<Button type="submit" variant="tint" size="compact">Add a resource</Button>
						</form>
					</section>
				</aside>
			</div>
		</div>
	</PageSheet>
{/if}

<style>
	.deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		width: 100%;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.deal__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.deal__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-7);
	}
	.deal__side {
		order: -1;
	}
	.deal__main,
	.deal__side {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		min-width: 0;
	}
	@media (min-width: 64rem) {
		.deal__grid {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		}
		.deal__side {
			order: 0;
		}
	}
	.deal__photo {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.deal__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.deal__saved {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.deal__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.deal__inline {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
</style>
