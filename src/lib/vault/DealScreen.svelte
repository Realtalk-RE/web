<script>
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealRow from '#lib/components/DealRow/DealRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import StepCard from '#lib/components/StepCard/StepCard.svelte';
	import StepTrack from '#lib/components/StepTrack/StepTrack.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import DealFrame from './DealFrame.svelte';
	import FindPerson from '#lib/people/FindPerson.svelte';
	import { dealCity } from '#lib/people/people.js';
	import { placeLabelled } from '#lib/places/resolve.js';
	import AskSheet from '#lib/people/AskSheet.svelte';
	import { signInHref } from '#lib/auth';
	import { squad } from '#lib/squad/squad.svelte.js';
	import StepHelp from './StepHelp.svelte';
	import { helperFor, questionTo } from './helpers.js';
	import NextPanel from './NextPanel.svelte';
	import SharedDealCard from './SharedDealCard.svelte';
	import { dealCardCalculation } from './dealCard.js';
	import { factsOf, stepFactsOf, streetOf, subOf, trackOf } from './dealView.js';
	import { reminders } from './reminders.svelte.js';
	import {
		BOARD,
		NEXT_STAGE,
		addAsk,
		addLink,
		addSub,
		getDeal,
		removeDeal,
		removeLink,
		removeSub,
		setCheck,
		setImage,
		setNotes,
		setStage,
		setSubDone,
		markOf,
		MENU_STAGES,
		stageOfMark
	} from './deals.js';
	import { closeDeal } from './closeDeal.js';
	import { recordFor } from './records.js';
	import { STEP_ABOUT } from './steps.js';
	import StepRecord from './StepRecord.svelte';
	import { syncStatus } from './syncStatus.svelte.js';

	let { id } = $props();

	const ctx = useClerkContext();
	const labelOf = (stage) => BOARD.find((s) => s.id === stage)?.label ?? '';
	const NOTES_DELAY_MS = 500;

	let deal = $state(null);
	let loaded = $state(false);
	let drafts = $state({ analyze: '', offer: '', escrow: '', prep: '' });
	let closing = $state(false);
	let linkLabel = $state('');
	let linkUrl = $state('');
	let linkError = $state('');
	let notes = $state('');
	let photoLink = $state('');
	let photoMessage = $state('');
	let findingPhoto = $state(false);
	let brokenPhoto = $state('');

	const money = (n) => `$${Math.round(Number(n)).toLocaleString('en-US')}`;

	const numbers = $derived(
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

	const rowsOf = (stageId) => trackOf(deal, stageId).steps;
	const firstOpen = (stageId) =>
		rowsOf(stageId).find((row) => !row.done)?.id ?? rowsOf(stageId)[0]?.id ?? '';
	const progressOf = (stageId) => {
		const { steps, done } = trackOf(deal, stageId);
		return steps.length ? `${done} of ${steps.length}` : '';
	};
	const tabs = $derived(
		deal
			? BOARD.map((stage) => ({
					id: stage.id,
					mark: markOf(stage.id),
					label: stage.label,
					count: progressOf(stage.id),
					href: `#${stage.id}`
				}))
			: []
	);
	const homeStage = $derived(deal?.stage === 'vault' ? 'prep' : (deal?.stage ?? 'analyze'));
	const shownCard = $derived(deal ? dealCardCalculation(deal) : null);
	let cardOpen = $state(false);

	const city = $derived(deal ? dealCity(deal.address) : null);
	let asking = $state(false);
	let question = $state('');
	let finding = $state(false);
	let helpStep = $state('');
	let asked = $state('');
	const helper = $derived(helperFor(helpStep, city));

	function findPerson(stepId) {
		helpStep = stepId;
		finding = true;
	}

	function ask(stepId, person) {
		if (!ctx.auth?.userId) return goto(signInHref());
		helpStep = stepId;
		asked = person ? person.displayName || person.handle : '';
		finding = false;
		question = questionTo(person, helperFor(stepId, city).question);
		asking = true;
	}

	function saveAsk(post) {
		addAsk(deal.id, helpStep, post.id, asked);
		refresh();
		message = 'Your question is in the forums.';
	}

	function inviteToSquad() {
		finding = false;
		squad.openSheet();
	}

	let open = $state('');
	let picked = $state('');
	let message = $state('');
	const track = $derived(deal && open ? trackOf(deal, open) : null);
	const openRows = $derived(track?.steps ?? []);

	async function goToStep(stepId) {
		picked = stepId;
		await tick();
		document.getElementById(`step-${stepId}`)?.scrollIntoView({
			block: 'start',
			behavior: prefersReducedMotion.current ? 'instant' : 'smooth'
		});
	}

	function show(stageId) {
		open = stageId;
		picked = firstOpen(stageId);
		message = '';
	}

	function follow(event, stage) {
		event.preventDefault();
		show(stage.id);
	}

	function refresh() {
		deal = getDeal(id);
	}

	onMount(() => {
		refresh();
		notes = deal?.notes ?? '';
		if (deal) show(homeStage);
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

	function mark(row, on) {
		if (row.custom) setSubDone(deal.id, row.id, on);
		else setCheck(deal.id, row.id, on);
		refresh();
		if (!on) return;
		const left = rowsOf(open).find((r) => !r.done);
		if (left && !row.check) {
			goToStep(left.id);
			return;
		}
		const next = NEXT_STAGE[open];
		if (open !== deal.stage || !next) return;
		const finishedLabel = labelOf(open);
		move(next);
		show(next);
		message = `${finishedLabel} is done. On to ${labelOf(next)}.`;
	}

	function recorded(row) {
		const before = deal.stage;
		refresh();
		if (deal.stage !== before) {
			show(deal.stage);
			message = `${labelOf(before)} is done. On to ${labelOf(deal.stage)}.`;
			return;
		}
		if (deal.checks?.[row.id]) mark(row, true);
	}

	function addSubIssue(event, stage) {
		event.preventDefault();
		if (!addSub(deal.id, stage, drafts[stage])) return;
		drafts[stage] = '';
		refresh();
	}

	function dropSub(row) {
		removeSub(deal.id, row.id);
		refresh();
	}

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
		findingPhoto = true;
		photoMessage = '';
		const found = await lookupProperty(deal.title).catch(() => null);
		findingPhoto = false;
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

	function changeStage(stage) {
		move(stage);
		show(stage);
	}

	async function close() {
		closing = true;
		await closeDeal(deal, ctx.auth.userId);
		goto('/me/profile?tab=doors');
	}

	function pass() {
		removeDeal(deal.id);
		goto('/deals');
	}
</script>

<svelte:head><title>{deal ? deal.title : 'Deal'} · RealTalk</title></svelte:head>

{#if !loaded || !deal}
	<DealFrame>
		{#if loaded}
			<EmptyState
				icon="briefcase"
				title="We can’t find this deal"
				note="It may have been passed on, or saved on another device."
			>
				{#snippet action()}<Button variant="tint" href="/deals">Back to the pipeline</Button
					>{/snippet}
			</EmptyState>
		{/if}
	</DealFrame>
{:else}
	<DealFrame
		stages={tabs}
		active={open}
		label="Stages"
		back="/deals/stage/{homeStage}"
		backLabel="All deals in {labelOf(homeStage)}"
		onfollow={follow}
	>
		<DealRow
			title={streetOf(deal)}
			sub={subOf(deal)}
			image={deal.image}
			facts={factsOf(deal, reminders.forDeal(deal.id))}
			level={1}
		>
			<div class="deal">
				<div class="deal__line">
					<span>{track.summary || 'Saved to your Watchlist'}</span>
					{#if deal.stage === 'vault'}
						<Button variant="tint" size="compact" href="/me/profile?tab=doors"
							>Closed · see it in My doors</Button
						>
					{:else}
						<StageMenu
							stages={MENU_STAGES}
							value={markOf(deal.stage)}
							onchange={(mark) => changeStage(stageOfMark(mark))}
							removeLabel="Pass"
							onremove={pass}
						/>
					{/if}
				</div>
				{#if message}<p class="deal__message" role="status">{message}</p>{/if}

				{#if open === 'watch'}
					<NextPanel
						title={deal.stage === 'watch' ? 'Next: Start analyzing' : 'Saved to your Watchlist'}
						note={deal.stage === 'watch'
							? 'Run the numbers and decide if it’s worth an offer.'
							: 'You saved this property, then moved it on.'}
					>
						{#snippet actions()}
							{#if deal.stage === 'watch'}
								<Button size="compact" shape="squircle" onclick={() => changeStage('analyze')}
									>Start analyzing</Button
								>
							{/if}
						{/snippet}
					</NextPanel>
				{:else}
					<StepTrack steps={openRows} {picked} label="Steps in {labelOf(open)}" onpick={goToStep} />
					<div class="deal__steps">
						{#each openRows as step, i (step.id)}
							<StepCard
								id="step-{step.id}"
								num={i + 1}
								total={openRows.length}
								title={step.title}
								state={step.state}
								status={step.status}
								about={STEP_ABOUT[step.id] ?? (step.custom ? 'A step you added.' : '')}
								todo={step.note}
								fine={step.fine}
								facts={stepFactsOf(deal, step.id)}
								children={step.post || recordFor(step.id) ? details : undefined}
								help={helperFor(step.id, city) ? help : undefined}
							>
								{#snippet tools()}
									{#each step.actions as action (action.label)}
										<Button variant="outline" size="compact" shape="squircle" href={action.href}
											>{action.label}</Button
										>
									{/each}
									{#if step.custom}
										<Button variant="ghost-quiet" size="compact" onclick={() => dropSub(step)}
											>Remove</Button
										>
									{/if}
								{/snippet}
								{#snippet action()}
									{#if step.close && deal.stage === 'prep'}
										<Button size="compact" shape="squircle" disabled={closing} onclick={close}
											>Add it to your vault</Button
										>
									{:else if step.done}
										<Button variant="ghost" size="compact" onclick={() => mark(step, false)}
											>Mark not done</Button
										>
									{:else}
										<Button
											variant={step.state === 'now' ? 'primary' : 'outline'}
											size="compact"
											shape="squircle"
											onclick={() => mark(step, true)}>Mark step done</Button
										>
									{/if}
								{/snippet}
							</StepCard>
							{#snippet help()}
								{#key step.state}
									<StepHelp
										helper={helperFor(step.id, city)}
										{city}
										asks={deal.asks.filter((ask) => ask.stepId === step.id)}
										active={step.state === 'now'}
										onask={(person) => ask(step.id, person)}
										onfind={() => findPerson(step.id)}
									/>
								{/key}
							{/snippet}
							{#snippet details()}
								{#if step.post}
									<div>
										<Button variant="outline" size="compact" shape="squircle" href={step.post}
											>Open your post</Button
										>
									</div>
								{/if}
								{#if recordFor(step.id)}
									{#key deal.id}
										<StepRecord {deal} stepId={step.id} onchange={() => recorded(step)} />
									{/key}
								{/if}
							{/snippet}
						{/each}
					</div>
					<form class="deal__inline" onsubmit={(e) => addSubIssue(e, open)}>
						<Input label="Add your own step to {labelOf(open)}" bind:value={drafts[open]} />
						<Button type="submit" variant="tertiary" disabled={!drafts[open].trim()}>Add</Button>
					</form>
				{/if}
			</div>
		</DealRow>

		<div class="deal__sections">
			<section class="deal__section" aria-label="The numbers">
				<SectionHead title="The numbers" level={2} size="title" />
				{#if numbers.length}<FigureList figures={numbers} />{/if}
				<div class="deal__actions">
					<Button variant="tint" size="compact" href={deal.href}>
						<Icon name="calculator" size={16} />
						{deal.calc ? 'Change the numbers' : 'Run the numbers'}
					</Button>
					{#if shownCard}
						<Button variant="tint" size="compact" onclick={() => (cardOpen = true)}>
							<Icon name="receipt" size={16} /> Deal card
						</Button>
					{/if}
				</div>
			</section>

			<section class="deal__section" aria-label="Notes">
				<SectionHead title="Notes" level={2} size="title" />
				<Input kind="multiline" rows={5} label="Notes on this deal" bind:value={notes} />
			</section>

			<section class="deal__section" aria-label="Resources">
				<SectionHead title="Resources" level={2} size="title" />
				{#if deal.links.length}
					<div>
						{#each deal.links as link (link.id)}
							<ListRow title={link.label} sub={link.href} href={link.href}>
								{#snippet trailing()}
									<Button variant="ghost-quiet" size="compact" onclick={() => dropLink(link)}
										>Remove</Button
									>
								{/snippet}
							</ListRow>
						{/each}
					</div>
				{/if}
				<form class="deal__inline" onsubmit={addResource}>
					<Input label="Name" bind:value={linkLabel} />
					<Input label="Web address or email" bind:value={linkUrl} error={linkError} />
					<Button type="submit" variant="tertiary">Add</Button>
				</form>
			</section>

			{#if deal.kind === 'property'}
				<section class="deal__section" aria-label="Photo">
					<SectionHead title="Photo" level={2} size="title" />
					{#if deal.image && deal.image !== brokenPhoto}
						<img
							class="deal__photo"
							src={deal.image}
							alt="Photo of {deal.title}"
							referrerpolicy="no-referrer"
							onerror={() => (brokenPhoto = deal.image)}
						/>
					{/if}
					<div class="deal__actions">
						<Button variant="tint" size="compact" disabled={findingPhoto} onclick={findPhoto}>
							{findingPhoto ? 'Looking…' : deal.image ? 'Find another photo' : 'Find a photo'}
						</Button>
						{#if deal.image}
							<Button variant="ghost-quiet" size="compact" onclick={removePhoto}>Remove</Button>
						{/if}
					</div>
					<form class="deal__inline" onsubmit={usePhoto}>
						<Input label="Or paste a photo link" bind:value={photoLink} />
						<Button type="submit" variant="tertiary" disabled={!photoLink.trim()}>Use it</Button>
					</form>
					{#if photoMessage}<p class="deal__saved" role="status">{photoMessage}</p>{/if}
				</section>
			{/if}
		</div>

		<p class="deal__saved">
			{#if !syncStatus.account}Saved on this device. Sign in to keep your deals on every device.
			{:else if syncStatus.failed}Saved on this device. We’ll keep trying to save it to your
				account.
			{:else}Saved to your account.{/if}
		</p>
	</DealFrame>

	<FindPerson
		bind:open={finding}
		{helper}
		{city}
		onask={(person) => ask(helpStep, person)}
		oninvite={inviteToSquad}
	/>
	<AskSheet
		bind:open={asking}
		name={asked}
		{question}
		cityCode={placeLabelled(city?.label)?.code ?? ''}
		onposted={saveAsk}
	/>

	<Sheet bind:open={cardOpen} placement="center" label="Deal card">
		{#if shownCard}
			<div class="deal__card">
				<SheetHeader title="Deal card" onclose={() => (cardOpen = false)} />
				<SharedDealCard calculation={shownCard} createdAt={deal.addedAt} />
			</div>
		{/if}
	</Sheet>
{/if}

<style>
	.deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		color: var(--rt-ink);
	}
	.deal__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		color: var(--rt-ink-2);
	}
	.deal__message {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
	}
	.deal__steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding-top: var(--rt-space-3);
	}
	.deal__inline {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--rt-space-3);
	}
	.deal__inline > :global(:not(button)) {
		flex: 1 1 10rem;
	}
	.deal .deal__inline {
		max-width: var(--rt-width-narrow);
	}
	.deal__sections {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: var(--rt-space-6) var(--rt-space-7);
		padding: var(--rt-space-6) 0;
	}
	.deal__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.deal__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.deal__photo {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.deal__saved {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
</style>
