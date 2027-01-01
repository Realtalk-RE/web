<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { STAGE_MARKS } from '#lib/components/StageMenu/stages.js';

	const STAGE_RAMP = {
		watch: 'color-mix(in oklch, var(--rt-blue) 65%, var(--rt-paper))',
		analyze: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-paper))',
		offer: 'var(--rt-blue)',
		escrow: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-ink))',
		vault: 'color-mix(in oklch, var(--rt-blue) 58%, var(--rt-ink))'
	};
	const stageInk = (id) => STAGE_RAMP[markOf(id)] ?? STAGE_RAMP.watch;
	import { lookupProperty } from '#lib/listings/data.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import {
		BOARD,
		NEXT_STAGE,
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
	import { stepGroups } from './steps.js';
	import { recordFor } from './records.js';
	import ReminderSheet from './ReminderSheet.svelte';
	import StepRecord from './StepRecord.svelte';
	import { REACH_OUT } from './reminderTimes.js';
	import { completeReminder, reminders, whenText } from './reminders.svelte.js';
	import { syncStatus } from './syncStatus.svelte.js';

	let { id } = $props();

	const ctx = useClerkContext();
	const labelOf = (stage) => BOARD.find((s) => s.id === stage)?.label ?? '';
	const NOTES_DELAY_MS = 500;

	let deal = $state(null);
	let reminding = $state(null);
	const dealReminders = $derived(deal ? reminders.forDeal(deal.id) : []);
	let loaded = $state(false);
	let drafts = $state({ analyze: '', offer: '', escrow: '', prep: '' });
	let closing = $state(false);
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
	const postedOn = (at) =>
		new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	const ORDER = BOARD.map((stage) => stage.id);
	const reached = $derived(
		deal ? (deal.stage === 'vault' ? ORDER.length : ORDER.indexOf(deal.stage)) : 0
	);
	const rowsOf = (stageId) => groups.find((g) => g.id === stageId)?.rows ?? [];
	const firstOpen = (stageId) =>
		rowsOf(stageId).find((row) => !row.done)?.id ?? rowsOf(stageId)[0]?.id ?? '';

	const tiles = $derived(
		BOARD.map((stage, index) => {
			const rows =
				stage.id === 'watch'
					? [{ id: 'saved', title: 'Saved to your watchlist', done: true }]
					: rowsOf(stage.id);
			const done = rows.filter((row) => row.done).length;
			const state =
				index < reached || (rows.length && done === rows.length && index === reached)
					? 'done'
					: index === reached
						? 'now'
						: 'later';
			const status =
				state === 'done'
					? 'Done'
					: stage.id === 'watch'
						? 'Saved'
						: done
							? `${done} of ${rows.length} done`
							: state === 'now'
								? `${rows.length} steps`
								: 'Up next';
			return { ...stage, rows, done, state, status };
		})
	);

	let open = $state('');
	let picked = $state('');
	let message = $state('');
	const openTile = $derived(tiles.find((t) => t.id === open) ?? tiles[0]);
	const openRows = $derived(open === 'watch' ? [] : rowsOf(open));
	const step = $derived(openRows.find((row) => row.id === picked) ?? openRows[0] ?? null);
	const stepIndex = $derived(openRows.findIndex((row) => row.id === step?.id));

	function show(stageId, scroll = true) {
		open = stageId;
		picked = firstOpen(stageId);
		message = '';
		if (scroll)
			document.getElementById('deal-stage')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	$effect(() => {
		if (!open) return;
		const row = document.querySelector('.deal__tiles');
		const tile = row?.querySelector(`[data-stage="${open}"]`);
		if (row && tile) row.scrollTo({ left: tile.offsetLeft - row.offsetLeft, behavior: 'smooth' });
	});

	function pick(event, row) {
		event.preventDefault();
		picked = row.id;
	}

	function refresh() {
		deal = getDeal(id);
	}

	onMount(() => {
		refresh();
		notes = deal?.notes ?? '';
		if (deal) show(deal.stage === 'vault' ? 'prep' : deal.stage, false);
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
			picked = left.id;
			return;
		}
		const next = NEXT_STAGE[open];
		if (open !== deal.stage || !next) return;
		const finishedLabel = labelOf(open);
		move(next);
		show(next, false);
		message = `${finishedLabel} is done. On to ${labelOf(next)}.`;
	}

	function recorded(row) {
		const before = deal.stage;
		refresh();
		if (deal.stage !== before) {
			show(deal.stage, false);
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

	function changeStage(stage) {
		move(stage);
		show(stage, false);
	}

	async function close() {
		closing = true;
		await closeDeal(deal, ctx.auth.userId);
		goto('/portfolio');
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
						stages={MENU_STAGES}
						value={markOf(deal.stage)}
						onchange={(mark) => changeStage(stageOfMark(mark))}
						removeLabel="Pass"
						onremove={pass}
					/>
				{/if}
				<p class="deal__saved">
					{#if !syncStatus.account}Saved on this device. Sign in to keep your deals on every device.
					{:else if syncStatus.failed}Saved on this device. We’ll keep trying to save it to your
						account.
					{:else}Saved to your account.{/if}
				</p>
			</div>

			<nav class="deal__tiles" aria-label="Stages">
				{#each tiles as tile, i (tile.id)}
					<a
						class="deal__tile deal__tile--{tile.state}"
						class:deal__tile--open={tile.id === open}
						href="#deal-stage"
						data-stage={tile.id}
						aria-current={tile.id === open ? 'step' : undefined}
						style:--stage-ink={stageInk(tile.id)}
						onclick={(event) => {
							event.preventDefault();
							show(tile.id);
						}}
					>
						<span class="deal__tile-head">
							<span class="stage-icon"><Icon name={STAGE_MARKS[markOf(tile.id)]?.icon} /></span>
							<span class="deal__tile-name">{i}. {tile.label}</span>
						</span>
						<span class="deal__tile-note">{tile.note}</span>
						<ol class="deal__tile-steps">
							{#each tile.rows as row, n (row.id)}
								<li
									class="deal__tile-step"
									class:deal__tile-step--done={row.done || tile.state === 'done'}
								>
									<span class="deal__tile-num">
										{#if row.done || tile.state === 'done'}<Icon
												name="check"
												size={12}
											/>{:else}{n + 1}{/if}
									</span>
									<span class="deal__tile-title">{row.title}</span>
								</li>
							{/each}
						</ol>
						<span class="deal__tile-status">
							{#if tile.state === 'done'}<Icon name="check" size={14} />{/if}
							{tile.status}
						</span>
					</a>
				{/each}
			</nav>

			<div class="deal__grid">
				<div class="deal__main">
					<section
						id="deal-stage"
						class="deal__stage"
						aria-label="{openTile.label} steps"
						style:--stage-ink={stageInk(open)}
					>
						<div class="deal__stage-head">
							<span class="stage-icon"
								><Icon name={STAGE_MARKS[markOf(open)]?.icon} size={20} /></span
							>
							<h2 class="deal__stage-name">{openTile.label}</h2>
						</div>
						<p class="deal__note">{openTile.note}</p>
						{#if message}<p class="deal__message" role="status">{message}</p>{/if}

						{#if open === 'watch'}
							{#if deal.stage === 'watch'}
								<div class="deal__actions">
									<Button variant="primary" onclick={() => changeStage('analyze')}
										>Start analyzing</Button
									>
								</div>
							{:else}
								<p class="deal__note">You saved this property, then moved it on to analyzing.</p>
							{/if}
						{:else}
							<ol class="deal__steps">
								{#each openRows as row, i (row.id)}
									<li>
										<a
											class="deal__step"
											class:deal__step--done={row.done}
											class:deal__step--picked={row.id === step?.id}
											href="#deal-step"
											aria-current={row.id === step?.id ? 'step' : undefined}
											onclick={(event) => pick(event, row)}
										>
											<span class="deal__step-dot">
												{#if row.done}<Icon name="check" size={14} />{:else}{i + 1}{/if}
											</span>
											<span class="deal__step-title">{row.title}</span>
										</a>
									</li>
								{/each}
							</ol>

							{#if step}
								<div id="deal-step" class="deal__detail">
									<p class="deal__count">Step {stepIndex + 1} of {openRows.length}</p>
									<h3 class="deal__detail-title">{step.title}</h3>
									{#if step.note}<p class="deal__note">{step.note}</p>{/if}
									{#if step.fine}<p class="deal__fine">{step.fine}</p>{/if}
									{#if step.post}
										<div class="deal__post">
											<DealCard
												title={deal.title}
												href={step.post}
												sub="Posted in Review my deal{deal.forumPost?.at
													? ` · ${postedOn(deal.forumPost.at)}`
													: ''}"
												value=""
												showImage={deal.kind === 'property'}
												image={deal.image}
												imageAlt="Photo of {deal.title}"
											/>
										</div>
									{/if}
									{#if recordFor(step.id)}
										{#key `${deal.id}:${step.id}`}
											<StepRecord {deal} stepId={step.id} onchange={() => recorded(step)} />
										{/key}
									{/if}
									{#if step.actions.length}
										<div class="deal__actions">
											{#each step.actions as action (action.label)}
												<Button
													variant="tint"
													size="compact"
													href={action.href}
													target={action.target}
													rel={action.target && 'noopener'}>{action.label}</Button
												>
											{/each}
										</div>
									{/if}
									<div class="deal__actions">
										{#if step.close && deal.stage === 'prep'}
											<Button variant="primary" disabled={closing} onclick={close}
												>Add it to your vault</Button
											>
										{:else if step.check}
											<Checkbox
												label={step.title}
												checked={step.done}
												onchange={(on) => mark(step, on)}
											/>
										{:else if step.done}
											<Button variant="ghost" onclick={() => mark(step, false)}
												>Mark not done</Button
											>
										{:else}
											<Button variant="primary" onclick={() => mark(step, true)}>Mark done</Button>
										{/if}
										{#if step.custom}
											<Button variant="ghost-quiet" size="compact" onclick={() => dropSub(step)}
												>Remove</Button
											>
										{/if}
									</div>
								</div>
							{/if}

							<form class="deal__inline" onsubmit={(e) => addSubIssue(e, open)}>
								<Input label="Add your own step to {openTile.label}" bind:value={drafts[open]} />
								<Button type="submit" variant="tint" size="compact">Add</Button>
							</form>
						{/if}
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

					<section class="deal__section" aria-label="Reminders">
						<SectionHead title="Reminders" level={2} size="title" />
						{#if dealReminders.length}
							<Card>
								{#each dealReminders as reminder (reminder.id)}
									<ListRow title={reminder.title} sub={whenText(reminder.at)}>
										{#snippet trailing()}
											<Button
												variant="ghost-quiet"
												size="compact"
												onclick={() => completeReminder(reminder.id)}>Done</Button
											>
										{/snippet}
									</ListRow>
								{/each}
							</Card>
						{/if}
						<div class="deal__actions">
							<Button variant="tint" size="compact" onclick={() => (reminding = deal)}
								><Icon name="bell" size={16} /> Set a reminder</Button
							>
						</div>
					</section>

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

<ReminderSheet
	bind:home={reminding}
	task={deal?.stage === 'watch' ? REACH_OUT : 'Follow up on this deal'}
	href={deal ? `/deals/${encodeURIComponent(deal.id)}` : ''}
/>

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
	.deal__tiles {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		gap: var(--rt-space-3);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.deal__tile {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: var(--rt-space-4);
		border: 1px solid transparent;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-decoration: none;
		scroll-snap-align: start;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.deal__tile--open {
		border-color: var(--stage-ink);
		box-shadow: inset 0 0 0 1px var(--stage-ink);
	}
	.deal__tile-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.deal__tile-name {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: var(--rt-weight-semibold);
	}
	.deal__tile-note {
		color: var(--rt-ink-2);
	}
	.deal__tile-steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.deal__tile-step {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
	}
	.deal__tile-step--done {
		background: color-mix(in srgb, var(--stage-ink) 14%, var(--rt-paper));
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.deal__tile-num {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		color: var(--rt-ink-2);
	}
	.deal__tile-step--done .deal__tile-num {
		border-color: transparent;
		background: var(--stage-ink);
		color: var(--rt-paper);
	}
	.deal__tile-title {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.deal__tile-status {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		margin-top: auto;
		color: var(--rt-ink-2);
	}
	@media (max-width: 64rem) {
		.deal__tiles {
			grid-auto-columns: minmax(15rem, 1fr);
		}
	}
	@media (max-width: 40rem) {
		.deal__tiles {
			grid-auto-columns: 85%;
			scroll-snap-type: x mandatory;
		}
	}

	.deal__stage {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		scroll-margin-top: var(--rt-space-8);
	}
	.deal__stage-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.deal__stage-name {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.deal__message {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		color: var(--stage-ink);
	}
	.deal__steps {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(5.5rem, 1fr);
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.deal__step {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-1);
		border-radius: var(--rt-radius-well);
		color: var(--rt-ink-2);
		text-align: center;
		text-decoration: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.deal__step--picked {
		background: color-mix(in srgb, var(--stage-ink) 12%, transparent);
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.deal__step-dot {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-6);
		height: var(--rt-space-6);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.deal__step--picked .deal__step-dot {
		border-color: var(--stage-ink);
	}
	.deal__step--done .deal__step-dot {
		border-color: transparent;
		background: var(--stage-ink);
		color: var(--rt-paper);
	}
	.deal__detail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-well);
	}
	.deal__count {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal__detail-title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.deal__note,
	.deal__fine {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.deal__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
	.deal__post {
		max-width: 24rem;
		padding-top: var(--rt-space-2);
	}
	.stage-icon {
		display: inline-flex;
		flex: none;
		color: var(--stage-ink, var(--rt-blue));
	}
</style>
