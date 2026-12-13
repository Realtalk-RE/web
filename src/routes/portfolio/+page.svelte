<script>
	import { onMount } from 'svelte';
	import { takeVaultDraft } from '#lib/vault/deals.js';
	import { tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { afterNavigate, goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import HoldingsTable from '#lib/components/HoldingsTable/HoldingsTable.svelte';
	import AllocationBar from '#lib/components/AllocationBar/AllocationBar.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import PortfolioCity from '#lib/components/PortfolioCity/PortfolioCity.svelte';
	import TownWidget from '#lib/components/TownWidget/TownWidget.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { createConfirm } from '#lib/components/ConfirmDialog/confirm.svelte.js';
	import { markets } from '#lib/market/markets.js';
	import { propertyTypes } from '#lib/properties/types.js';
	import { hasErrors, validateDraft } from '#lib/portfolio/validate.js';
	import {
		addProperty,
		editProperty,
		emptyDraft,
		listPortfolio,
		removeProperty,
		toDraft,
		toWholeDollars
	} from '#lib/portfolio/api.js';
	import {
		addGuest,
		editGuest,
		getPortfolioMode,
		listDemo,
		listGuest,
		moveGuestToAccount,
		removeGuest,
		setPortfolioMode
	} from '#lib/portfolio/guest.js';
	import { VALUE_FIELD, editStep, returnPath } from '#lib/portfolio/edit.js';
	import {
		COLUMN_SETS,
		DEFAULT_PHONE_METRIC,
		PORTFOLIO_GROUPS,
		PHONE_METRICS,
		RANGES,
		VIEWS,
		allocationOf,
		cellsFor,
		chartCoverage,
		chartOf,
		cityOf,
		citySummary,
		coverageNote,
		exclusionNotes,
		figureGroups,
		metricsOf,
		money,
		nextSort,
		phoneListOf,
		resolveSort,
		signed,
		snapshotFigures,
		sortHoldings,
		sortNote,
		totalsOf
	} from '#lib/portfolio/holdings.js';

	const ADD_BUTTON_ID = 'portfolio-add';
	const VALUE_INPUT_ID = 'portfolio-current-value';
	const FORM_TITLE_ID = 'portfolio-form-title';
	const CARD_PADDING = 'clamp(0.75rem, 3vw, 1rem)';
	const MISSING_PROPERTY = 'That property isn’t in your doors.';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth.userId);
	const authKnown = $derived(ctx.isLoaded);

	const NO_MARKET = 'Somewhere else';
	const marketLabels = [...markets.map((m) => m.name), NO_MARKET];
	const typeLabels = propertyTypes.map((t) => t.name);
	const imageFor = (type) =>
		['multifamily', 'duplex'].includes(type)
			? '/design/homes/indy-duplex.svg'
			: '/design/homes/mesa-ranch.svg';

	const MODES = [
		{ id: 'demo', label: 'Demo portfolio' },
		{ id: 'mine', label: 'My portfolio' }
	];

	const NEW_PORTFOLIO = [{ id: 'new', label: 'Create new portfolio' }];

	let mode = $state('');
	const demo = $derived(mode === 'demo');
	const pageTitle = $derived(MODES.find((m) => m.id === mode)?.label ?? 'Portfolio');

	let properties = $state([]);
	let loading = $state(true);
	let loaded = $state(false);
	let loadError = $state('');
	let notice = $state('');

	let formOpen = $state(false);
	let editingId = $state('');
	let draft = $state(emptyDraft());
	let saving = $state(false);
	let formError = $state('');
	let submitted = $state(false);
	const fieldErrors = $derived(submitted ? validateDraft(draft) : {});

	let formCard = $state();
	let formTitle = $state();
	let column = $state();
	let opener = null;
	let handledEdit = '';
	let previousPath = '';

	let marketLabel = $state(NO_MARKET);
	let typeLabel = $state(typeLabels[0]);

	let view = $state('overview');
	let sortState = $state({ key: 'value', dir: 'desc' });

	const sortable = $derived(COLUMN_SETS[view]);
	const sort = $derived(resolveSort(sortable, sortState));
	const totals = $derived(totalsOf(properties));
	const holdings = $derived(
		properties.map((p) => ({
			id: p.id,
			title: p.name,
			sub: [p.city, p.units > 1 ? `${p.units} doors` : '1 door', p.value > 0 ? '' : 'No value']
				.filter(Boolean)
				.join(' · '),
			image: imageFor(p.type),
			href: `/doors/${p.id}`,
			metrics: metricsOf(p)
		}))
	);
	const hasTrend = $derived(view === 'overview' && holdings.some((h) => h.metrics.trend));
	const columns = $derived(
		hasTrend ? [...sortable, { key: 'trend', label: 'Past year', sortable: false }] : sortable
	);
	const tableRows = $derived(
		sortHoldings(holdings, sort).map((h) => ({
			...h,
			cells: { ...cellsFor(sortable, h.metrics), trend: { points: h.metrics.trend } }
		}))
	);
	const tableTotals = $derived({
		cells: { ...cellsFor(sortable, totals), trend: { points: totals.trend } }
	});
	const tableNotes = $derived(
		exclusionNotes(
			totals,
			sortable.map((c) => c.key)
		)
	);
	let range = $state('1Y');
	const charted = $derived(
		chartCoverage(
			properties,
			RANGES.find((r) => r.id === range),
			Date.now()
		)
	);
	const chart = $derived(chartOf(charted.series));
	const chartNote = $derived(coverageNote(charted));
	const cards = $derived(figureGroups(snapshotFigures(totals), PORTFOLIO_GROUPS));
	const allocation = $derived(allocationOf(properties, (p) => p.market));
	const sourceDate = $derived(
		properties.length
			? new Date(Math.max(...properties.map((p) => Date.parse(p.updated_at)))).toLocaleDateString(
					'en-US',
					{ month: 'short', day: 'numeric', year: 'numeric' }
				)
			: ''
	);

	const previewCashFlow = $derived(
		toWholeDollars(draft.monthly_rent) -
			toWholeDollars(draft.monthly_mortgage) -
			toWholeDollars(draft.monthly_expenses)
	);

	const stats = $derived([
		{ label: 'Doors', value: String(properties.reduce((total, p) => total + p.units, 0)) },
		{
			label: 'Cash flow / mo',
			value: signed(totals.cashFlow),
			tone: totals.cashFlow > 0 ? 'up' : undefined
		},
		{ label: 'Rent / mo', value: money(totals.rent) }
	]);

	const planning = $derived(formOpen && !editingId);
	const plannedBuilding = $derived(
		planning
			? {
					type: propertyTypes.find((t) => t.name === typeLabel)?.id ?? 'single-family',
					units: Math.max(1, toWholeDollars(draft.units)),
					rented: toWholeDollars(draft.monthly_rent) > 0
				}
			: null
	);
	let celebrate = $state(0);
	let townExpanded = $state(false);

	const cityHomes = $derived(cityOf(properties));
	const cityTotals = $derived(citySummary(properties, totals));

	let phoneMetric = $state(DEFAULT_PHONE_METRIC);
	const phoneList = $derived(phoneListOf(holdings, phoneMetric));

	async function load() {
		loading = true;
		loadError = '';
		try {
			let body;
			if (demo) {
				body = listDemo();
			} else if (signedIn) {
				await moveGuestToAccount(addProperty).catch(() => null);
				body = await listPortfolio();
			} else {
				body = listGuest();
			}
			properties = body.properties;
			loaded = true;
		} catch (err) {
			loadError = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (authKnown && !mode) mode = getPortfolioMode(signedIn ? 'mine' : 'demo');
	});

	$effect(() => {
		if (authKnown && mode) load();
	});

	let closedDeal = $state(null);
	onMount(() => (closedDeal = takeVaultDraft()));

	$effect(() => {
		if (!closedDeal || !authKnown || !mode) return;
		const start = closedDeal;
		untrack(() => {
			closedDeal = null;
			changeMode('mine');
			openForm(null, { start });
		});
	});

	afterNavigate(({ from }) => {
		previousPath = from?.url.pathname ?? '';
	});

	$effect(() => {
		const link = {
			requested: demo ? '' : (page.url.searchParams.get('edit') ?? ''),
			loaded,
			properties
		};
		untrack(() => followEditLink(link));
	});

	function followEditLink(link) {
		const step = editStep({ ...link, handled: handledEdit });
		if (step === 'wait') return;
		const previous = handledEdit;
		handledEdit = link.requested;
		if (step === 'close') {
			if (editingId === previous) hideForm();
		} else if (step === 'open') {
			openForm(
				link.properties.find((p) => p.id === link.requested),
				{ focusValue: page.url.searchParams.get('field') === VALUE_FIELD }
			);
		} else {
			hideForm();
			notice = MISSING_PROPERTY;
			goto('/portfolio', { replace: true, reset: false });
		}
	}

	function openForm(property = null, { focusValue = false, start = null } = {}) {
		opener = document.activeElement;
		notice = '';
		editingId = property?.id ?? '';
		draft = property ? toDraft(property) : { ...emptyDraft(), ...start };
		marketLabel = markets.find((m) => m.code === draft.market)?.name ?? NO_MARKET;
		typeLabel = propertyTypes.find((t) => t.id === draft.type)?.name ?? typeLabels[0];
		formError = '';
		submitted = false;
		formOpen = true;
		revealForm(focusValue);
	}

	async function revealForm(focusValue) {
		await tick();
		const target = focusValue ? document.getElementById(VALUE_INPUT_ID) : formTitle;
		if (focusValue) target?.scrollIntoView({ block: 'center' });
		else if (planning) column?.scrollIntoView({ block: 'nearest' });
		else formCard?.scrollIntoView({ block: 'start' });
		target?.focus({ preventScroll: true });
	}

	function hideForm() {
		formOpen = false;
		editingId = '';
	}

	async function restoreFocus() {
		await tick();
		const canFocus = (element) =>
			element instanceof HTMLElement &&
			element !== document.body &&
			element.getClientRects().length > 0;
		const fallbacks = [document.getElementById(ADD_BUTTON_ID), column?.querySelector('a, button')];
		[opener, ...fallbacks].find(canFocus)?.focus();
	}

	function leaveFor(path) {
		if (previousPath === path) history.back();
		else goto(path, { replace: true });
	}

	async function closeForm({ deleted = false } = {}) {
		const origin = deleted ? '' : returnPath(page.url.searchParams);
		hideForm();
		if (origin) {
			leaveFor(origin);
			return false;
		}
		if (page.url.searchParams.has('edit')) {
			await goto('/portfolio', { replace: true, reset: false });
		}
		await restoreFocus();
		return true;
	}

	async function finishChange(options) {
		if (!(await closeForm(options))) return;
		await load();
		await restoreFocus();
	}

	async function save(event) {
		event.preventDefault();
		if (saving) return;
		submitted = true;
		if (hasErrors(validateDraft(draft))) {
			formError = 'Fix the highlighted fields and try again.';
			return;
		}
		draft.market = markets.find((m) => m.name === marketLabel)?.code ?? '';
		draft.type = propertyTypes.find((t) => t.name === typeLabel)?.id ?? 'single-family';
		saving = true;
		formError = '';
		try {
			if (!signedIn) {
				if (editingId) editGuest(editingId, draft);
				else addGuest(draft);
			} else if (editingId) await editProperty(editingId, draft);
			else await addProperty(draft);
		} catch (err) {
			formError = err.message;
			return;
		} finally {
			saving = false;
		}
		const added = !editingId;
		await finishChange();
		if (added) celebrate += 1;
	}

	async function remove() {
		const target = properties.find((p) => p.id === editingId);
		if (
			!target ||
			saving ||
			!(await confirmer.ask({
				title: `Delete ${target.name}?`,
				message: 'This can’t be undone.',
				confirmLabel: 'Delete'
			}))
		)
			return;
		saving = true;
		formError = '';
		try {
			if (signedIn) await removeProperty(target.id);
			else removeGuest(target.id);
		} catch (err) {
			formError = err.message;
			return;
		} finally {
			saving = false;
		}
		await finishChange({ deleted: true });
	}

	const confirmer = createConfirm();
	const canAdd = $derived(authKnown && !demo && properties.length > 0 && !loadError);
	const pending = $derived(!authKnown || !mode || (loading && !properties.length));

	function changeMode(next) {
		if (next === mode) return;
		hideForm();
		notice = '';
		properties = [];
		mode = next;
		setPortfolioMode(next);
	}

	function startMine() {
		changeMode('mine');
		openForm();
	}
</script>

<svelte:head><title>{pageTitle} · RealTalk</title></svelte:head>

{#snippet skeleton()}
	<div class="portfolio__skeleton" role="status" aria-label="Loading your portfolio">
		<div class="portfolio__skeleton" aria-hidden="true">
			<PortfolioCity loading />
			<div class="portfolio__skeleton-stats">
				{#each [0, 1, 2] as cell (cell)}
					<div class="portfolio__skeleton-stat">
						<Skeleton kind="title" width="60%" />
						<Skeleton kind="line" width="80%" />
					</div>
				{/each}
			</div>
			<div class="portfolio__skeleton-words">
				<Skeleton kind="line" width="7rem" />
				<Skeleton kind="block" width="12rem" height="var(--rt-display-line)" />
				<Skeleton kind="line" width="14rem" />
			</div>
			<div class="portfolio__card">
				<Skeleton kind="title" width="8rem" />
				<div class="portfolio__skeleton-chart rt-bleed rt-bleed--flush">
					<Skeleton kind="block" height="13.75rem" />
				</div>
				<Skeleton kind="block" height="2rem" />
			</div>
			<div class="portfolio__cards">
				{#each PORTFOLIO_GROUPS as card (card.title)}
					<Card padding={CARD_PADDING} plainOnPhone flat>
						<div class="portfolio__card">
							<Skeleton kind="title" width="6rem" />
							<Skeleton kind="text" />
						</div>
					</Card>
				{/each}
			</div>
			<div class="portfolio__skeleton-words">
				<Skeleton kind="title" width="8rem" />
				{#each [0, 1, 2] as row (row)}
					<div class="portfolio__skeleton-row">
						<Skeleton kind="block" width="4rem" height="4rem" />
						<div>
							<Skeleton kind="line" width="55%" />
							<Skeleton kind="line" width="35%" />
						</div>
						<Skeleton kind="line" width="4rem" />
					</div>
				{/each}
			</div>
		</div>
	</div>
{/snippet}

{#snippet propertyForm()}
	<form class="portfolio__form" aria-labelledby={FORM_TITLE_ID} onsubmit={save}>
		<h2
			class="portfolio__head portfolio__form-title"
			id={FORM_TITLE_ID}
			tabindex="-1"
			bind:this={formTitle}
		>
			{editingId ? 'Edit property' : 'Add a property'}
		</h2>
		<Input label="Name" error={fieldErrors.name} placeholder="Mesa ranch" bind:value={draft.name} />
		<Input
			label="Address"
			error={fieldErrors.address}
			placeholder="Optional"
			bind:value={draft.address}
		/>
		<Input
			label="Purchased on"
			error={fieldErrors.purchased_on}
			placeholder="2024-03-12"
			bind:value={draft.purchased_on}
		/>
		<div class="portfolio__pair">
			<Input label="City" error={fieldErrors.city} placeholder="Mesa" bind:value={draft.city} />
			<Select label="Market" options={marketLabels} bind:value={marketLabel} />
		</div>
		<div class="portfolio__pair">
			<Select label="Type" options={typeLabels} bind:value={typeLabel} />
			<Input label="Doors" error={fieldErrors.units} inputmode="numeric" bind:value={draft.units} />
		</div>

		<h3 class="portfolio__sub">Every month</h3>
		<div class="portfolio__pair">
			<Input
				label="Rent"
				error={fieldErrors.monthly_rent}
				inputmode="decimal"
				placeholder="$0"
				bind:value={draft.monthly_rent}
			/>
			<Input
				label="Mortgage"
				error={fieldErrors.monthly_mortgage}
				inputmode="decimal"
				placeholder="$0"
				bind:value={draft.monthly_mortgage}
			/>
		</div>
		<Input
			label="Other costs"
			error={fieldErrors.monthly_expenses}
			inputmode="decimal"
			placeholder="$0"
			bind:value={draft.monthly_expenses}
		/>

		<h3 class="portfolio__sub">What it’s worth</h3>
		<div class="portfolio__pair">
			<Input
				label="Purchase price"
				error={fieldErrors.purchase_price}
				inputmode="decimal"
				placeholder="$0"
				bind:value={draft.purchase_price}
			/>
			<Input
				id={VALUE_INPUT_ID}
				label="Value today"
				error={fieldErrors.current_value}
				inputmode="decimal"
				placeholder="$0"
				bind:value={draft.current_value}
			/>
		</div>
		<Input
			label="Loan balance"
			error={fieldErrors.loan_balance}
			inputmode="decimal"
			placeholder="$0"
			bind:value={draft.loan_balance}
		/>

		<p class="portfolio__preview" class:portfolio__preview--up={previewCashFlow > 0}>
			Cash flow <b>{signed(previewCashFlow)}</b> / mo
		</p>
		{#if formError}<p class="portfolio__error" role="alert">{formError}</p>{/if}

		<div class="portfolio__actions">
			<Button variant="primary" type="submit" disabled={saving}>
				{editingId ? 'Save changes' : 'Add property'}
			</Button>
			<Button variant="tertiary" onclick={() => closeForm()} disabled={saving}>Cancel</Button>
			{#if editingId}
				<Button variant="link" onclick={remove} disabled={saving}>Delete</Button>
			{/if}
		</div>
	</form>
{/snippet}

<PageSheet title={pageTitle} ruled={false}>
	{#snippet heading()}
		<SortMenu
			heading
			label="Portfolio"
			options={MODES}
			actions={demo ? NEW_PORTFOLIO : []}
			value={mode}
			onchange={changeMode}
			onaction={startMine}
		/>
	{/snippet}
	{#snippet action()}
		{#if !demo && (canAdd || pending)}
			<Button
				id={ADD_BUTTON_ID}
				variant="outline"
				size="compact"
				disabled={formOpen || pending}
				onclick={() => openForm()}
			>
				Add property
			</Button>
		{/if}
	{/snippet}

	<DealBoard />

	{#if !authKnown || !mode}
		{@render skeleton()}
	{:else}
		{#if notice}<p class="portfolio__notice" role="status">{notice}</p>{/if}
		<div class="portfolio__layout">
			{#if formOpen && !planning}
				<div class="portfolio__form-card" bind:this={formCard}>
					<Card plainOnPhone>
						{@render propertyForm()}
					</Card>
				</div>
			{/if}

			<div class="portfolio__column" bind:this={column}>
				{#if loading && !properties.length}
					{@render skeleton()}
				{:else if loadError}
					<EmptyState icon="info" title="Your doors didn’t load" note={loadError}>
						{#snippet action()}
							<Button variant="outline" onclick={load}>Try again</Button>
						{/snippet}
					</EmptyState>
				{:else if properties.length}
					{#if chart}
						<div class="portfolio__summary">
							<h2 class="portfolio__value">{money(chart.last)}</h2>
							<p class="portfolio__change" class:portfolio__change--up={chart.up}>
								{chart.change}
							</p>
						</div>
					{/if}
					<div class="portfolio__overview">
						<div class="portfolio__trend-column">
							{#if chart}
								<div class="portfolio__card portfolio__chart">
									<TrendChart
										bleed
										title={pageTitle}
										value={money(chart.last)}
										change={chart.change}
										up={chart.up}
										points={chart.points}
										min={chart.min}
										max={chart.max}
										tips={chart.tips}
										yTicks={chart.yTicks}
										xTicks={chart.xTicks}
										label="Value of {pageTitle.toLowerCase()}, {range}"
									/>
									<SegmentedControl
										label="Period"
										size="small"
										options={RANGES}
										active={range}
										onchange={(id) => (range = id)}
									/>
									{#if chartNote}
										<span class="portfolio__eyebrow" aria-live="polite">{chartNote}</span>
									{/if}
								</div>
							{/if}
							<div class="portfolio__stats">
								<StatStrip {stats} />
							</div>
							<section class="portfolio__holdings" aria-label="Properties">
								<Card padding="0" plainOnPhone flat>
									<div class="portfolio__holdings-body">
										<div class="portfolio__holdings-head">
											<div class="portfolio__holdings-title">
												<h2 class="portfolio__head">Properties</h2>
												<span class="portfolio__eyebrow portfolio__wide" aria-live="polite">
													{sortNote(view, sort)}
												</span>
												<span class="portfolio__eyebrow portfolio__narrow" aria-live="polite">
													{phoneList.note}
												</span>
											</div>
											<div class="portfolio__views portfolio__wide">
												<SegmentedControl
													label="Columns"
													options={VIEWS}
													active={view}
													onchange={(id) => (view = id)}
												/>
											</div>
										</div>
										<div class="portfolio__table portfolio__wide">
											<HoldingsTable
												caption="Properties"
												nameLabel="Property"
												{columns}
												rows={tableRows}
												totals={tableTotals}
												{sort}
												onsort={(key) => (sortState = nextSort(sort, key))}
											/>
											{#each tableNotes as note (note)}
												<span class="portfolio__eyebrow">{note}</span>
											{/each}
										</div>
										<div class="portfolio__list portfolio__narrow">
											<SegmentedControl
												label="Show and sort by"
												size="small"
												options={PHONE_METRICS}
												active={phoneMetric}
												onchange={(id) => (phoneMetric = id)}
											/>
											<PortfolioList size={48} properties={phoneList.rows} addLabel="" />
										</div>
									</div>
								</Card>
							</section>
						</div>
						<div class="portfolio__town">
							<TownWidget
								bind:expanded={townExpanded}
								properties={cityHomes}
								summary={cityTotals}
								source={sourceDate ? `Your entries · ${sourceDate}` : ''}
								canAdd={!formOpen || planning}
								plan={plannedBuilding}
								{celebrate}
								onadd={() => (planning ? revealForm(false) : openForm())}
								onopen={(id) => goto(`/doors/${id}`)}
								onclose={() => planning && closeForm()}
							>
								{#snippet dock()}
									{@render propertyForm()}
								{/snippet}
							</TownWidget>
							<div class="portfolio__cards">
								{#each cards as card (card.title)}
									<Card padding={CARD_PADDING} plainOnPhone flat>
										<div class="portfolio__card">
											<h2 class="portfolio__head">{card.title}</h2>
											<FigureList figures={card.figures} />
											{#each exclusionNotes(totals, card.notes) as note (note)}
												<span class="portfolio__eyebrow">{note}</span>
											{/each}
										</div>
									</Card>
								{/each}
								<div class="portfolio__allocation">
									{#if allocation.length}
										<Card padding={CARD_PADDING} plainOnPhone flat>
											<div class="portfolio__card">
												<h2 class="portfolio__head">Value by city</h2>
												<AllocationBar parts={allocation} />
											</div>
										</Card>
									{/if}
								</div>
							</div>
						</div>
					</div>
				{:else}
					<PortfolioCity
						summary={{ title: 'No properties yet' }}
						canAdd={!formOpen || planning}
						plan={plannedBuilding}
						{celebrate}
						onadd={() => (planning ? revealForm(false) : openForm())}
					>
						{#snippet dock()}
							{@render propertyForm()}
						{/snippet}
					</PortfolioCity>
					{#if !planning}
						<PortfolioList
							size={64}
							properties={[]}
							addLabel="Add your first property"
							onadd={() => openForm()}
						/>
					{/if}
					{#if !planning}
						<div class="portfolio__sample">
							<Button variant="outline" onclick={() => changeMode('demo')}>
								See the demo portfolio
							</Button>
						</div>
					{/if}
				{/if}
			</div>
		</div>
	{/if}
</PageSheet>

<div class="portfolio__confirm">
	<ConfirmDialog
		bind:open={confirmer.open}
		{...confirmer.options}
		onconfirm={confirmer.confirm}
		oncancel={confirmer.cancel}
	/>
</div>

<style>
	.portfolio__sample {
		display: flex;
		justify-content: center;
		padding-top: var(--rt-space-4);
	}
	@media (max-width: 767px) {
		.portfolio__column,
		.portfolio__holdings,
		.portfolio__skeleton,
		.portfolio__form {
			gap: var(--rt-space-4);
		}
		.portfolio__stats :global(.rt-stat-strip),
		.portfolio__skeleton-stats {
			border: 0;
			padding-block: 0;
		}
		.portfolio__list :global(.rt-portfolio__row) {
			padding-block: var(--rt-space-4);
		}
	}
	.portfolio__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-6);
		align-items: start;
	}
	.portfolio__column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.portfolio__column[hidden] {
		display: none;
	}
	.portfolio__form-card {
		min-width: 0;
		width: 100%;
		max-width: var(--rt-width-read);
		scroll-margin-top: 9rem;
	}
	@media (max-width: 767px) {
		.portfolio__form-card {
			scroll-margin-top: 4.5rem;
		}
	}
	.portfolio__column :global(.rt-portfolio) {
		border-top: 0;
	}
	.portfolio__column :global(.rt-portfolio__words),
	.portfolio__column :global(.rt-holdings__words),
	.portfolio__column :global(.rt-allocation__label) {
		overflow-wrap: anywhere;
	}
	.portfolio__column :global(.rt-allocation__legend li) {
		flex-wrap: wrap;
	}
	.portfolio__column :global(.rt-allocation__legend .rt-allocation__label) {
		flex-basis: 4rem;
		min-width: 4rem;
	}
	.portfolio__column :global(.rt-allocation__legend .rt-allocation__share) {
		margin-left: auto;
	}
	.portfolio__column :global(.rt-holdings__figure) {
		white-space: nowrap;
	}
	.portfolio__chart :global(.rt-trend-chart__head) {
		display: none;
	}
	.portfolio__summary {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.portfolio__value {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		font-variant-numeric: tabular-nums;
	}
	.portfolio__change {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.portfolio__change--up {
		color: var(--rt-up);
	}
	.portfolio__skeleton,
	.portfolio__skeleton-words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.portfolio__skeleton {
		gap: var(--rt-space-5);
	}
	.portfolio__skeleton-words {
		gap: var(--rt-space-2);
	}
	.portfolio__skeleton-stats {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--rt-space-2) var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.portfolio__skeleton-stat {
		display: grid;
		justify-items: center;
		gap: var(--rt-space-1);
	}
	.portfolio__skeleton-row {
		display: grid;
		grid-template-columns: 4rem minmax(0, 1fr) 4rem;
		align-items: center;
		gap: var(--rt-space-4);
		min-height: 7rem;
		box-sizing: border-box;
		padding-block: var(--rt-space-3);
	}
	.portfolio__skeleton-chart :global(.rt-skeleton__shape) {
		border-radius: 0;
	}
	.portfolio__notice {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.portfolio__eyebrow {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.portfolio__holdings {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.portfolio__list,
	.portfolio__table > :global(.portfolio__eyebrow),
	.portfolio__holdings-head {
		padding: 0 var(--rt-space-4);
	}
	@media (max-width: 767px) {
		.portfolio__list,
		.portfolio__table > :global(.portfolio__eyebrow),
		.portfolio__holdings-head {
			padding: 0;
		}
	}
	.portfolio__holdings-body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding-block: var(--rt-space-3);
	}
	.portfolio__holdings-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-5);
	}
	.portfolio__holdings-title {
		display: flex;
		flex-direction: column;
	}
	.portfolio__views {
		width: min(26rem, 100%);
	}
	.portfolio__table,
	.portfolio__list {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	@media (max-width: 79.999rem) {
		.portfolio__wide {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.portfolio__allocation {
			display: none;
		}
	}
	@media (min-width: 80rem) {
		.portfolio__narrow {
			display: none;
		}
	}
	@media (max-width: 30rem) {
		.portfolio__list :global(.rt-portfolio__row) {
			gap: var(--rt-space-3);
		}
		.portfolio__list :global(.rt-portfolio__spark),
		.portfolio__list :global(.rt-portfolio__arrow) {
			display: none;
		}
		.portfolio__stats :global(.rt-stat-strip .rt-stat-strip__stat) {
			padding-inline: var(--rt-space-2);
		}
		.portfolio__stats :global(.rt-stat-strip.rt-stat-strip--title dd) {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.portfolio__chart :global(.rt-segmented .rt-segmented__option) {
			flex: 1;
			padding-inline: var(--rt-space-1);
		}
	}
	@media (max-width: 22.5rem) {
		.portfolio__stats :global(.rt-stat-strip.rt-stat-strip--title dd) {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.portfolio__list :global(.rt-portfolio__row) {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			row-gap: var(--rt-space-1);
		}
		.portfolio__list :global(.rt-portfolio__thumb) {
			grid-row: span 2;
			align-self: start;
		}
		.portfolio__list :global(.rt-portfolio__row .rt-portfolio__figures) {
			align-items: flex-start;
		}
	}
	.portfolio__stats {
		overflow-wrap: anywhere;
	}
	.portfolio__trend-column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.portfolio__overview {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-4);
		align-items: start;
	}
	.portfolio__town {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.portfolio__town .portfolio__cards {
		grid-template-columns: minmax(0, 1fr);
	}
	@media (min-width: 1024px) {
		.portfolio__overview {
			grid-template-columns: minmax(0, 1fr) 20rem;
			column-gap: var(--rt-space-6);
		}
		.portfolio__chart {
			min-width: 0;
		}
		.portfolio__chart :global(.rt-trend-chart--bleed) {
			margin-inline: 0;
		}
	}
	@media (min-width: 768px) {
		.portfolio__chart :global(.rt-segmented) {
			width: fit-content;
		}
	}
	.portfolio__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-4);
		align-items: start;
	}
	@media (min-width: 768px) {
		.portfolio__cards:not(.portfolio__town .portfolio__cards) {
			grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		}
	}
	.portfolio__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.portfolio__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.portfolio__head {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
	}
	.portfolio__form-title:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.portfolio__sub {
		margin: var(--rt-space-3) 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	.portfolio__pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-3);
	}
	@media (max-width: 30rem) {
		.portfolio__pair {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.portfolio__preview {
		margin: var(--rt-space-2) 0 0;
		color: var(--rt-ink-2);
	}
	.portfolio__preview b {
		color: var(--rt-ink);
	}
	.portfolio__preview--up b {
		color: var(--rt-up);
	}
	.portfolio__error {
		margin: 0;
		color: var(--rt-error);
	}
	.portfolio__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.portfolio__confirm :global(.rt-confirm__title) {
		overflow-wrap: anywhere;
	}
</style>
