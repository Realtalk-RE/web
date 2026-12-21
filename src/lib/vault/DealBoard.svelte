<script>
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import DealCalc from '#lib/calculators/DealCalc.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import { STAGE_MARKS } from '#lib/components/StageMenu/stages.js';

	const STAGE_RAMP = {
		watch: 'color-mix(in oklch, var(--rt-blue) 65%, var(--rt-paper))',
		analyze: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-paper))',
		offer: 'var(--rt-blue)',
		escrow: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-ink))',
		vault: 'color-mix(in oklch, var(--rt-blue) 58%, var(--rt-ink))'
	};
	let explain = $state(null);
	let numbersAddress = $state('');
	function runNumbers(event) {
		event.preventDefault();
		const address = numbersAddress.trim();
		if (!address) return;
		goto(`/analyze/cash-flow?${new URLSearchParams({ address, picked: '1' })}`);
	}

	const STEP_ART = {
		numbers: 'calculator',
		repairs: 'wrench',
		'second-opinion': 'chat',
		'forum-test': 'mail'
	};
	const STAGE_ART = {
		watch: 'eye',
		analyze: 'calculator',
		offer: 'mail',
		escrow: 'key',
		vault: 'house'
	};
	const stageInk = (id) => STAGE_RAMP[markOf(id)] ?? STAGE_RAMP.watch;
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		canSave,
		saveProperty,
		setSavedImage,
		SIGN_UP_HREF,
		tidyAddress
	} from '#lib/calculators/savedProperties.js';
	import { closeDeal } from './closeDeal.js';
	import { dragCard } from './dragCard.js';
	import { STEP_ABOUT, nextStep, stepsFor } from './steps.js';
	import { recordFor, recordHref, recordSummary } from './records.js';
	import {
		BOARD,
		CHECKLISTS,
		clearPassedDeals,
		listDeals,
		NEXT_STAGE,
		removeDeal,
		setCheck,
		setStage,
		tidySavedAddresses,
		trackResult,
		untrackedResults,
		markOf,
		forumPostHref
	} from './deals.js';

	let { stage = '', steps = false } = $props();

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let dragging = $state('');
	let over = $state('');
	let slotHeight = $state(0);
	let adding = $state(false);
	let running = $state(null);
	let mounted = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => {
			const own = deals.filter((d) => d.stage === stage.id);
			return { ...stage, deals: own, rows: rowsFor(stage.id, own) };
		})
	);
	const detail = $derived(columns.find((column) => column.id === stage) ?? null);
	const guides = $derived(columns.filter((column) => column.id !== 'watch'));
	const stageHref = (id) => (id === 'watch' ? '/deals/watchlist' : `/deals/stage/${id}`);
	const photos = (column) => column.deals.filter((d) => d.image).slice(0, 3);
	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const added = (deal, step) => deal.subs.filter((sub) => sub.stage === step);
	const segments = (deal, stage) => [
		...stepsFor(deal, stage).map((step) => ({
			key: step.id,
			title: step.title,
			done: !!deal.checks?.[step.id]
		})),
		...added(deal, stage).map((sub) => ({ key: sub.id, title: sub.title, done: sub.done }))
	];
	const GUIDE_DEAL = { numbers: {}, checks: {}, kind: 'property', title: '', href: '' };
	const nextLabel = (stage) => BOARD.find((s) => s.id === NEXT_STAGE[stage])?.label ?? '';

	function rowsFor(stageId, own) {
		const held = deals.find((d) => d.id === dragging);
		if (!held) return own;
		const rows = own.filter((d) => d.id !== held.id);
		if (stageId !== (over || held.stage)) return rows;
		const before = deals.slice(0, deals.indexOf(held)).filter((d) => d.stage === stageId);
		return rows.toSpliced(before.length, 0, { id: 'slot', slot: true });
	}

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	onMount(() => {
		clearPassedDeals();
		tidySavedAddresses();
		refresh();
		mounted = true;
	});

	$effect(() => {
		if (!member) return;
		let active = true;
		findMissingPhotos(() => active);
		return () => (active = false);
	});

	async function findMissingPhotos(isActive) {
		for (const deal of listDeals().filter((d) => d.needsPhoto)) {
			if (!isActive()) return;
			setSavedImage(deal.title, '');
			const found = await lookupProperty(deal.title).catch(() => null);
			if (!found?.imageUrl) continue;
			setSavedImage(deal.title, found.imageUrl);
			if (isActive()) refresh();
		}
	}

	async function move(deal, stage) {
		if (!deal || deal.stage === stage) return;
		setStage(deal.id, stage);
		refresh();
	}

	async function close(deal) {
		await closeDeal(deal, !!ctx.auth.userId);
		goto('/portfolio');
	}

	function dragOptions(deal) {
		return {
			onstart: (height) => {
				slotHeight = height;
				dragging = deal.id;
			},
			onover: (stage) => (over = stage),
			onend: (stage) => {
				const held = deals.find((d) => d.id === deal.id);
				dragging = '';
				over = '';
				if (stage) move(held, stage);
			}
		};
	}

	let upNext = $state(null);

	function markDone(deal, step) {
		setCheck(deal.id, step.id, true);
		refresh();
		const fresh = deals.find((d) => d.id === deal.id);
		const next = fresh ? nextStep(fresh, fresh.stage) : null;
		upNext = next && !next.close ? { dealId: deal.id, stepId: next.id } : null;
		if (!upNext) return;
		requestAnimationFrame(() =>
			document.getElementById(`step-${next.id}`)?.scrollIntoView({
				behavior: prefersReducedMotion.current ? 'auto' : 'smooth',
				block: 'center'
			})
		);
	}

	function upNextFor(column, stepId) {
		if (upNext?.stepId !== stepId) return null;
		const deal = column.deals.find((d) => d.id === upNext.dealId);
		const step = deal && stepsFor(deal, column.id).find((s) => s.id === stepId);
		if (!step) return null;
		const action = step.actions.find((a) => !a.href.startsWith('mailto:')) ?? step.actions[0];
		return {
			deal,
			label: action ? action.label : 'Open the deal',
			href: action ? action.href : dealHref(deal)
		};
	}

	function trackedFor(column, stepId) {
		if (stepId === 'second-opinion')
			return column.deals
				.filter((d) => d.forumPost)
				.map((d) => ({ deal: d, href: forumPostHref(d), sub: 'See the post in Review my deal' }));
		if (!recordFor(stepId)) return [];
		return column.deals
			.filter((d) => d.records?.[stepId])
			.map((d) => ({
				deal: d,
				href: recordHref(stepId, d.records[stepId]) || dealHref(d),
				sub: recordSummary(stepId, d.records[stepId], d)
			}));
	}

	const countLabel = (stepId) =>
		stepId === 'second-opinion' ? 'posted' : (recordFor(stepId)?.count ?? '');

	function remove(deal) {
		removeDeal(deal.id);
		refresh();
	}

	function track(result) {
		trackResult(result);
		refresh();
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
</script>

{#snippet addAction()}
	<Button
		variant="ghost-quiet"
		shape="circle"
		size="glyph"
		aria-label={member ? 'Add a property' : 'Sign up free to save a property'}
		href={member ? undefined : SIGN_UP_HREF}
		onclick={member ? () => (adding = true) : undefined}
	>
		<Icon name="plus" size={16} />
	</Button>
{/snippet}

{#snippet stepGuides()}
	<div class="board__guides board__guides--row">
		{#each guides as column (column.id)}
			{@const guide = stepsFor(GUIDE_DEAL, column.id)}
			<div class="board__guide" style:--stage-ink={stageInk(column.id)}>
				<span class="board__guide-head">
					<span class="stage-icon"
						><Icon name={STAGE_MARKS[markOf(column.id)]?.icon} size={18} /></span
					>
					<span class="board__guide-label">{column.num}. {column.label}</span>
					<span class="board__guide-count">{guide.length} steps</span>
				</span>
				<ol class="board__guide-steps">
					{#each guide as step, i (step.id)}
						<li>
							<ListRow
								title={step.title}
								compact
								divider={false}
								onclick={() => (explain = { step, column, num: i + 1 })}
							>
								{#snippet leading()}<span class="board__step-num">{i + 1}</span>{/snippet}
								{#snippet trailing()}
									{#if STEP_ART[step.id]}<LessonArt icon={STEP_ART[step.id]} size={24} still />{/if}
									<Icon name="help" size={16} />
								{/snippet}
							</ListRow>
						</li>
					{/each}
				</ol>
				<a class="board__guide-open" href={stageHref(column.id)}
					>Open {column.label}{column.deals.length ? ` · ${plural(column.deals.length)}` : ''}
					<Icon name="arrow-right" size={16} /></a
				>
			</div>
		{/each}
	</div>
{/snippet}

{#if steps}
	<section class="board board__how" aria-label="Your deal pipeline">
		<div class="board__start">
			<Button variant="tint" href="/deals"
				><Icon name="arrow-left" size={18} /> Back to your deal funnel</Button
			>
		</div>
		{@render stepGuides()}
		<div class="board__start board__start--end">
			<span class="board__start-text">
				<b>Ready to start?</b>
				<span>Go back to your deal funnel and add your first property to the Watchlist.</span>
			</span>
			<Button variant="primary" size="large" href="/deals"
				><Icon name="arrow-left" size={20} /> Start my pipeline</Button
			>
		</div>
	</section>
{:else}
	<section class="board" aria-label="Deal board">
		<nav
			class="board__stages"
			class:rt-bleed={stage}
			class:board__stages--compact={stage}
			aria-label="Deal stages"
		>
			{#each columns as column, i (column.id)}
				{@const pics = photos(column)}
				<div class="board__cell board__cell--{i}">
					<a
						class="board__stage"
						class:board__stage--over={over === column.id}
						href={stageHref(column.id)}
						data-stage={column.id}
						aria-current={column.id === stage ? 'page' : undefined}
						aria-label="{column.num}. {column.label}, {plural(column.deals.length)}"
						style:--stage-ink={stageInk(column.id)}
					>
						<span class="board__stage-top">
							<span class="board__stage-art"
								><LessonArt
									icon={STAGE_ART[markOf(column.id)] ?? 'eye'}
									size={stage ? 32 : 56}
									still
								/></span
							>
							<span class="board__stage-num">Stage {column.num}</span>
						</span>
						<span class="board__stage-label">{column.label}</span>
						{#if !stage}<span class="board__stage-note">{column.note}</span>{/if}
						<span class="board__stage-foot">
							<span class="board__stage-count"
								><b>{column.deals.length}</b> {column.deals.length === 1 ? 'deal' : 'deals'}</span
							>
							{#if !stage && pics.length}
								<span class="board__stage-pics" aria-hidden="true">
									{#each pics as deal (deal.id)}<img src={deal.image} alt="" />{/each}
								</span>
							{/if}
							<span class="board__stage-go"><Icon name="arrow-right" size={16} /></span>
						</span>
					</a>
					{#if !stage}
						<span class="board__arrow board__arrow--{i}" aria-hidden="true"
							><Icon name="arrow-right" size={16} /></span
						>
					{/if}
				</div>
			{/each}
			{#if !stage}
				<div class="board__cell board__cell--{columns.length}">
					<a
						class="board__stage board__stage--end"
						href="/portfolio"
						style:--stage-ink={stageInk('vault')}
					>
						<span class="board__stage-top">
							<span class="board__stage-art"><LessonArt icon="house" size={56} still /></span>
							<span class="board__stage-num">Finish</span>
						</span>
						<span class="board__stage-label">My doors</span>
						<span class="board__stage-note"
							>Rented and done. Your houses live here and count toward your portfolio.</span
						>
						<span class="board__stage-foot">
							<span class="board__stage-count">See my doors</span>
							<span class="board__stage-go"><Icon name="arrow-right" size={16} /></span>
						</span>
					</a>
				</div>
			{/if}
		</nav>

		{#if !stage}
			<div class="board__more">
				<Button variant="tint" href="/deals/steps"
					>Tell me more <Icon name="arrow-right" size={16} /></Button
				>
			</div>
		{/if}

		{#if detail}
			{@const column = detail}
			{@const guide = stepsFor(GUIDE_DEAL, column.id)}
			<section
				class="board__detail"
				id="stage-detail"
				aria-label={column.label}
				style:--stage-ink={stageInk(column.id)}
			>
				<header class="board__detail-head">
					<span class="stage-icon"
						><Icon name={STAGE_MARKS[markOf(column.id)]?.icon} size={24} /></span
					>
					<h1>{column.num}. {column.label}</h1>
					<span class="board__detail-count">{plural(column.deals.length)}</span>
					{#if column.id === 'watch'}
						<span class="board__detail-action">{@render addAction()}</span>
					{/if}
				</header>
				<p class="board__guide-note">{column.note}</p>
				<a class="board__back" href="/deals"><Icon name="arrow-left" size={16} /> All stages</a>
				{#if guide.length}
					<ol class="board__steps" aria-label="Steps in {column.label}">
						{#each guide as step, i (step.id)}
							{@const tracked = trackedFor(column, step.id)}
							{@const focus = upNextFor(column, step.id)}
							<li id="step-{step.id}">
								<details
									class="board__step"
									class:board__step--next={focus}
									open={focus ? true : undefined}
								>
									<summary>
										<span class="board__step-num">{i + 1}</span>
										<span class="board__step-title">{step.title}</span>
										{#if STEP_ART[step.id]}<span class="board__step-art"
												><LessonArt icon={STEP_ART[step.id]} size={28} still /></span
											>{/if}
										{#if tracked.length}
											<span class="board__step-tag">{tracked.length} {countLabel(step.id)}</span>
										{/if}
									</summary>
									<div class="board__step-body">
										{#if focus}
											<span class="board__up-next">
												<span>Up next for <b>{focus.deal.title}</b></span>
												<DealCard
													title={focus.deal.title}
													href={focus.href}
													sub={focus.deal.sub}
													value=""
													showImage={focus.deal.kind === 'property'}
													image={focus.deal.image}
													imageAlt="Photo of {focus.deal.title}"
												/>
												<Button variant="primary" size="compact" href={focus.href}
													>{focus.label}</Button
												>
											</span>
										{/if}
										<span
											>{step.id === 'numbers' ? 'Type the address and hit Enter.' : step.note}</span
										>
										{#if step.id === 'numbers'}
											<form class="board__address" onsubmit={runNumbers}>
												<Input
													label="House address"
													placeholder="123 Main St, City, ST"
													autocomplete="street-address"
													bind:value={numbersAddress}
												/>
												<Button variant="primary" type="submit" disabled={!numbersAddress.trim()}
													>Enter</Button
												>
											</form>
										{/if}
										{#if step.id === 'second-opinion' || recordFor(step.id)}
											{#if tracked.length}
												<span class="board__posts">
													{#each tracked as item (item.deal.id)}
														<DealCard
															title={item.deal.title}
															href={item.href}
															sub={item.sub}
															value=""
															showImage={item.deal.kind === 'property'}
															image={item.deal.image}
															imageAlt="Photo of {item.deal.title}"
														/>
													{/each}
												</span>
											{:else}
												<span>None of these deals have this filled in yet.</span>
											{/if}
										{/if}
										{#if step.actions.length && step.id !== 'numbers'}
											<span class="board__links">
												{#each step.actions.filter((a) => !a.href.startsWith('mailto:')) as action (action.label)}
													<a href={action.href}>{action.label}</a>
												{/each}
											</span>
										{/if}
									</div>
								</details>
							</li>
						{/each}
					</ol>
				{/if}

				{#if column.rows.length}
					<h3 class="board__cards-head">
						Your deals in {column.label}
						{#if guide.length}
							<span
								>Each bar shows how far that deal is through the {guide.length} steps above.</span
							>
						{/if}
					</h3>
				{/if}
				<div class="board__cards" data-scroller>
					{#each column.rows as deal (deal.id)}
						<div
							animate:flip={{ duration: prefersReducedMotion.current ? 0 : 200, easing: cubicOut }}
						>
							{#if deal.slot}
								<div class="board__slot" style:height="{slotHeight}px" data-slot></div>
							{:else}
								<div class="board__card" use:dragCard={dragOptions(deal)}>
									<DealCard
										title={deal.title}
										href={dealHref(deal)}
										sub={deal.sub}
										value={deal.value}
										showImage={deal.kind === 'property'}
										image={deal.image}
										imageAlt="Photo of {deal.title}"
									>
										{#snippet status()}
											<StageMenu
												stages={BOARD}
												value={column.id}
												onchange={(stage) => move(deal, stage)}
												removeLabel="Pass"
												onremove={() => remove(deal)}
											/>
										{/snippet}
										{#snippet action()}
											<Button
												variant="ghost-quiet"
												shape="circle"
												size="glyph"
												aria-label="Run numbers"
												title="Run numbers"
												onclick={() => (running = deal)}
											>
												<Icon name="calculator" size={16} />
											</Button>
										{/snippet}
									</DealCard>
									{#if CHECKLISTS[column.id]}
										{@const parts = segments(deal, column.id)}
										{@const done = parts.filter((part) => part.done).length}
										<a
											class="board__progress"
											href={dealHref(deal)}
											style:--stage-ink={stageInk(column.id)}
											aria-label="{done} of {parts.length} steps done in {column.label}. Open the deal."
										>
											<span class="board__bar">
												{#each parts as part, i (part.key)}
													<span
														class="board__segment"
														class:board__segment--done={part.done}
														class:board__segment--next={!part.done &&
															i === parts.findIndex((p) => !p.done)}
														title="{part.done ? 'Done' : 'To do'}: {part.title}"
													></span>
												{/each}
											</span>
											<span class="board__count">{done} of {parts.length} steps</span>
										</a>
									{/if}
									<div class="board__next">
										{#if column.id === 'watch'}
											<Button variant="ghost" size="compact" onclick={() => move(deal, 'analyze')}
												>Start analyzing</Button
											>
										{:else}
											{@const next = nextStep(deal, column.id)}
											{#if next && !next.close}
												<span class="board__next-title">Next: {next.title}</span>
												<Button variant="tint" size="compact" onclick={() => markDone(deal, next)}
													>Mark done</Button
												>
											{:else if column.id === 'prep'}
												<Button variant="tint" size="compact" onclick={() => close(deal)}
													>Add it to your vault</Button
												>
											{:else}
												<Button
													variant="tint"
													size="compact"
													onclick={() => move(deal, NEXT_STAGE[column.id])}
													>Move to {nextLabel(column.id)}</Button
												>
											{/if}
											{#if column.id === 'prep' && next && !next.close}
												<Button variant="ghost" size="compact" onclick={() => close(deal)}
													>Add to vault</Button
												>
											{/if}
										{/if}
									</div>
								</div>
							{/if}
						</div>
					{/each}
				</div>
				{#if !column.rows.length}
					<p class="board__empty">
						{column.id === 'watch'
							? 'Tap + to add a property you’re keeping an eye on.'
							: `No deals in ${column.label} yet. Change a deal’s stage from its card, or drag it onto a stage above.`}
					</p>
				{/if}
			</section>
		{/if}

		{#if recent.length && (!stage || stage === 'watch' || stage === 'analyze')}
			<section class="board__group" aria-labelledby="saved-results">
				<header class="board__detail-head">
					<Icon name="calculator" size={20} />
					<h2 id="saved-results">Saved properties</h2>
					<span class="board__detail-count">{recent.length}</span>
				</header>
				<p class="board__group-note">
					Numbers you ran in the calculators that aren’t on the board yet. Add one to your Watchlist
					to start tracking it as a deal.
				</p>
				<ul class="board__results">
					{#each recent as r (r.at)}
						<li class="board__result">
							<span class="board__result-name">{r.name}</span>
							<span class="board__result-value">{r.label}: <b>{r.value}</b></span>
							<Button variant="tint" size="compact" onclick={() => track(r)}
								>Add to Watchlist</Button
							>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</section>
{/if}

<Sheet open={!!explain} onclose={() => (explain = null)} placement="center" label="About this step">
	{#if explain}
		<div class="board__explain" style:--stage-ink={stageInk(explain.column.id)}>
			<SheetHeader
				title={explain.step.headline ?? `${explain.num}. ${explain.step.title}`}
				onclose={() => (explain = null)}
			/>
			<span class="board__explain-stage">Stage {explain.column.num} · {explain.column.label}</span>
			{#if STEP_ABOUT[explain.step.id]}<p class="board__explain-about">
					{STEP_ABOUT[explain.step.id]}
				</p>{/if}
			<p><b>Tip:</b> {explain.step.note}</p>
			{#if explain.step.actions?.some((a) => !a.href.startsWith('mailto:'))}
				<span class="board__links">
					{#each explain.step.actions.filter((a) => !a.href.startsWith('mailto:')) as action (action.label)}
						<Button variant="tint" size="compact" href={action.href}>{action.label}</Button>
					{/each}
				</span>
			{/if}
			<Button variant="primary" href={stageHref(explain.column.id)}
				>Open {explain.column.label} <Icon name="arrow-right" size={16} /></Button
			>
		</div>
	{/if}
</Sheet>

<Sheet bind:open={adding} placement="center" label="Add a property">
	<div class="board__dialog">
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

<Sheet open={!!running} onclose={() => (running = null)} placement="center" label="Run numbers">
	{#if running}
		<div class="board__dialog">
			<SheetHeader title={running.title} onclose={() => (running = null)} />
			<DealCalc
				property={{
					price: Number(running.numbers.price) || 0,
					rent: Number(running.numbers.rent) || 0,
					address: running.kind === 'property' ? running.title : ''
				}}
			/>
		</div>
	{/if}
</Sheet>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.board__stages {
		--board-gap: var(--rt-space-7);
		--board-arrow: var(--rt-space-6);

		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 's0' 's1' 's2' 's3' 's4' 's5';
		gap: var(--board-gap);
	}
	.board__stages::-webkit-scrollbar {
		display: none;
	}
	.board__cell {
		position: relative;
		display: grid;
		min-width: 0;
	}
	.board__cell--0 {
		grid-area: s0;
	}
	.board__cell--1 {
		grid-area: s1;
	}
	.board__cell--2 {
		grid-area: s2;
	}
	.board__cell--3 {
		grid-area: s3;
	}
	.board__cell--4 {
		grid-area: s4;
	}
	.board__cell--5 {
		grid-area: s5;
	}
	.board__stages:not(.board__stages--compact) .board__stage {
		min-height: 12rem;
	}
	.board__arrow {
		position: absolute;
		z-index: var(--rt-z-raised);
		left: 50%;
		bottom: calc((var(--board-gap) + var(--board-arrow)) / -2);
		display: grid;
		place-items: center;
		width: var(--board-arrow);
		height: var(--board-arrow);
		translate: -50% 0;
		rotate: 90deg;
		border-radius: 50%;
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-blue-text);
	}
	.board__stages--compact {
		grid-template-columns: minmax(0, 0.5fr) repeat(4, minmax(0, 1fr));
		grid-template-areas: 's0 s1 s2 s3 s4';
		gap: var(--rt-space-3);
	}
	@media (min-width: 48rem) {
		.board__stages:not(.board__stages--compact) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-template-areas:
				's0 s1 s2'
				's5 s4 s3';
		}
		.board__stages:not(.board__stages--compact) .board__stage {
			aspect-ratio: 5 / 4;
			min-height: 14rem;
		}
		.board__arrow--0,
		.board__arrow--1 {
			top: 50%;
			bottom: auto;
			left: auto;
			right: calc((var(--board-gap) + var(--board-arrow)) / -2);
			translate: 0 -50%;
			rotate: none;
		}
		.board__arrow--3,
		.board__arrow--4 {
			top: 50%;
			bottom: auto;
			left: calc((var(--board-gap) + var(--board-arrow)) / -2);
			translate: 0 -50%;
			rotate: 180deg;
		}
	}
	.board__stage {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-height: 11rem;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: linear-gradient(
			160deg,
			color-mix(in srgb, var(--stage-ink) 18%, var(--rt-paper)),
			color-mix(in srgb, var(--stage-ink) 4%, var(--rt-paper))
		);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--stage-ink) 22%, transparent);
		color: var(--rt-ink);
		text-decoration: none;
		transition:
			box-shadow var(--rt-motion) var(--rt-motion-ease),
			translate var(--rt-motion) var(--rt-motion-ease);
	}
	.board__stage:hover,
	.board__stage--over,
	.board__stage[aria-current='page'] {
		box-shadow: inset 0 0 0 2px var(--stage-ink);
	}
	.board__stage:hover {
		translate: 0 calc(var(--rt-space-1) * -1);
	}
	.board__stage-top {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-2);
	}
	.board__address {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--rt-space-3);
	}
	.board__address > :global(:first-child) {
		flex: 1 1 16rem;
	}
	.board__stage-art {
		display: grid;
		place-items: center;
	}
	.board__stage-num {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--stage-ink);
	}
	.board__stage-label {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__stage-note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__stage-foot {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		margin-top: auto;
		padding-top: var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__stage-count b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__stage-pics {
		display: flex;
	}
	.board__stage-pics img {
		width: var(--rt-space-6);
		height: var(--rt-space-6);
		border-radius: var(--rt-radius-pill);
		object-fit: cover;
		box-shadow: 0 0 0 2px var(--rt-paper);
	}
	.board__stage-pics img + img {
		translate: calc(var(--rt-space-2) * -1) 0;
	}
	.board__stage-go {
		display: flex;
		margin-left: auto;
		color: var(--stage-ink);
	}
	.board__stages--compact .board__stage {
		min-height: 0;
		padding: var(--rt-space-3);
	}
	.board__stages--compact .board__stage-top {
		padding-bottom: 0;
	}
	.board__stages--compact .board__stage-label,
	.board__stages--compact .board__stage-count b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.board__stages--compact .board__stage-foot {
		padding-top: var(--rt-space-1);
	}
	.board__start {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.board__start--end {
		justify-content: space-between;
		padding: var(--rt-space-5);
		border: 2px solid var(--rt-blue);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in oklch, var(--rt-blue) 8%, var(--rt-paper));
	}
	.board__start-text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		color: var(--rt-ink-2);
	}
	.board__start-text b {
		color: var(--rt-ink);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__more {
		display: flex;
	}
	.board__how {
		gap: var(--rt-space-4);
	}
	.board__guides--row {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-items: stretch;
	}
	.board__guides {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-3);
	}
	.board__guide {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		transition: box-shadow var(--rt-motion) var(--rt-motion-ease);
	}
	.board__guide:hover {
		box-shadow: inset 0 0 0 2px var(--stage-ink);
	}
	.board__guide-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--stage-ink);
	}
	.board__guide-label {
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__guide-count {
		margin-left: auto;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__guide-steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__guide-steps li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--stage-ink) 12%, transparent);
	}
	.board__guide-steps li :global(.rt-list-row) {
		min-height: 0;
		padding: 0;
		font-size: inherit;
		line-height: inherit;
		color: var(--rt-ink);
	}
	.board__guide-steps li:hover {
		background: color-mix(in srgb, var(--stage-ink) 22%, transparent);
	}
	.board__explain {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.board__explain > :global(:first-child) {
		align-self: stretch;
	}
	.board__explain-stage {
		color: var(--stage-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__explain .board__explain-about {
		color: var(--rt-ink);
	}
	.board__explain p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.board__guide-open {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		margin-top: auto;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--stage-ink);
	}
	.board__back {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		gap: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	.board__detail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-height: max(24rem, 50dvh);
		padding-top: var(--rt-space-6);
		scroll-margin-top: var(--rt-space-8);
	}
	.board__detail-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--stage-ink);
	}
	.board__detail-head h1,
	.board__detail-head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__detail-count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__detail-action {
		display: flex;
		margin-left: auto;
	}
	.board__detail .board__steps {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		align-items: start;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.board__detail .board__step summary {
		padding: var(--rt-space-3) var(--rt-space-3);
	}
	.board__detail .board__step-num {
		width: var(--rt-space-6);
		height: var(--rt-space-6);
	}
	.board__detail .board__step-body {
		padding: 0 var(--rt-space-4) var(--rt-space-3);
	}
	.board__step-tag {
		margin-left: auto;
		flex: none;
		color: var(--rt-ink-2);
		font-weight: var(--rt-weight-medium);
	}
	.board__posts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-1);
	}
	.board__step--next {
		box-shadow: 0 0 0 2px var(--stage-ink);
	}
	.board__up-next {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-2);
		color: var(--rt-ink);
	}
	.board__cards-head {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__cards-head span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-medium);
		color: var(--rt-ink-2);
	}
	.board__cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 22rem));
		align-items: start;
		gap: var(--rt-space-3);
	}
	.board__empty {
		margin: 0;
		color: var(--rt-ink-2);
	}

	.board__card {
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.board__progress {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		text-decoration: none;
	}
	.board__bar {
		display: flex;
		flex: 1;
		gap: var(--rt-space-1);
	}
	.board__segment {
		flex: 1;
		height: var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.board__segment--done {
		background: var(--stage-ink);
	}
	.board__segment--next {
		background: color-mix(in srgb, var(--stage-ink) 30%, transparent);
	}
	.board__count {
		flex: none;
	}
	.board__next-title {
		flex: 1;
		min-width: 0;
	}
	.board__next {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.board__guide-note {
		margin: 0;
	}
	.board__steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.board__step {
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--stage-ink) 12%, transparent);
	}
	.board__step[open] {
		border-radius: var(--rt-radius-well);
	}
	.board__step summary {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-1) var(--rt-space-2);
		cursor: pointer;
		list-style: none;
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.board__step summary::-webkit-details-marker {
		display: none;
	}
	.board__step-num {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		border-radius: var(--rt-radius-pill);
		background: var(--stage-ink);
		color: var(--rt-paper);
	}
	.board__step-art {
		display: inline-flex;
		flex: none;
	}
	.board__step-title {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.board__step[open] .board__step-title {
		white-space: normal;
	}
	.board__step-body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: 0 var(--rt-space-3) var(--rt-space-2);
	}
	.board__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-3);
	}
	.board__links a {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}

	.board__slot {
		box-sizing: border-box;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		opacity: 0.6;
	}
	:global(.board__ghost) {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 1000;
		box-sizing: border-box;
		margin: 0;
		pointer-events: none;
		box-shadow: var(--rt-shadow-lift);
		rotate: 1.5deg;
		scale: 1.02;
		will-change: translate;
	}
	:global(html.board-dragging) {
		overflow: hidden;
		overscroll-behavior: none;
	}
	:global(html.board-dragging),
	:global(html.board-dragging *) {
		cursor: grabbing !important;
		user-select: none;
		-webkit-user-select: none;
	}

	.board__dialog {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}

	.board__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin-top: var(--rt-space-6);
		padding-top: var(--rt-space-6);
		border-top: 1px solid var(--rt-line);
	}
	.board__group .board__detail-head {
		color: var(--rt-ink);
	}
	.board__group-note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.board__results {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.board__result {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	.board__result-name {
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__result-value {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__result-value b {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}

	@media (max-width: 64rem) {
		.board__stages--compact {
			grid-template-columns: minmax(6rem, 0.5fr) repeat(4, minmax(11rem, 1fr));
			overflow-x: auto;
			scroll-snap-type: x proximity;
			scrollbar-width: none;
		}
		.board__stage {
			scroll-snap-align: start;
		}
		.board__guides--row {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(15rem, 80%);
			overflow-x: auto;
			scroll-snap-type: x proximity;
			scrollbar-width: none;
		}
		.board__guides--row > :global(*) {
			scroll-snap-align: start;
		}
	}
	@media (max-width: 40rem) {
		.board__stages--compact {
			grid-template-columns: 18% repeat(4, 36%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.board__ghost) {
			rotate: none;
			scale: none;
		}
	}
	.stage-icon {
		display: inline-flex;
		flex: none;
		color: var(--stage-ink, var(--rt-blue));
	}
</style>
