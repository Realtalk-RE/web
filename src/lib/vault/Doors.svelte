<script>
	import { page } from '$app/state';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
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
		COLUMN_SETS,
		RANGES,
		chartOf,
		portfolioSeries,
		sliceRange,
		VIEWS,
		allocationOf,
		cellOf,
		cellsFor,
		metricsOf,
		money,
		nextSort,
		resolveSort,
		signed,
		signedPercent,
		snapshotFigures,
		sortHoldings,
		totalsOf
	} from '#lib/portfolio/holdings.js';

	/** Numbers from a closed deal in the Vault, to start a new door with. */
	let { prefill = null, onprefilled } = $props();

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

	let properties = $state([]);
	let summary = $state(null);
	let loading = $state(true);
	let loadError = $state('');

	let formOpen = $state(false);
	let editingId = $state('');
	let draft = $state(emptyDraft());
	let saving = $state(false);
	let formError = $state('');
	let submitted = $state(false);
	const fieldErrors = $derived(submitted ? validateDraft(draft) : {});

	let marketLabel = $state(NO_MARKET);
	let typeLabel = $state(typeLabels[0]);

	let view = $state('overview');
	let sortState = $state({ key: 'value', dir: 'desc' });

	const sortable = $derived(COLUMN_SETS[view]);
	const sort = $derived(resolveSort(sortable, sortState));
	const totals = $derived(totalsOf(properties));
	const sortLabel = $derived(
		sort.key === 'title' ? 'house' : sortable.find((c) => c.key === sort.key).label
	);
	const sortNote = $derived(
		`Sorted by ${sortLabel}, ${sort.dir === 'asc' ? 'low to high' : 'high to low'}`
	);
	const holdings = $derived(
		properties.map((p) => ({
			id: p.id,
			title: p.name,
			sub: [p.city, p.units > 1 ? `${p.units} doors` : '1 door'].filter(Boolean).join(' · '),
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
	let range = $state('1Y');
	const chart = $derived(
		chartOf(
			sliceRange(
				portfolioSeries(properties),
				RANGES.find((r) => r.id === range),
				Date.now()
			)
		)
	);
	const figures = $derived(snapshotFigures(totals));
	const allocation = $derived(allocationOf(properties, (p) => p.city));
	const sourceDate = $derived(
		properties.length
			? new Date(Math.max(...properties.map((p) => Date.parse(p.updated_at)))).toLocaleDateString(
					'en-US',
					{ month: 'short', day: 'numeric', year: 'numeric' }
				)
			: ''
	);
	const headline = $derived(
		totals.gain === null
			? `${signed(totals.cashFlow)} a month`
			: `${signed(totals.gain)} (${signedPercent(totals.gainPct)}) since you bought`
	);
	const headlineUp = $derived(totals.gain === null ? totals.cashFlow > 0 : totals.gain > 0);

	const previewCashFlow = $derived(
		toWholeDollars(draft.monthly_rent) -
			toWholeDollars(draft.monthly_mortgage) -
			toWholeDollars(draft.monthly_expenses)
	);

	const stats = $derived(
		summary
			? [
					{ label: 'Doors', value: String(summary.doors) },
					{
						label: 'Cash flow / mo',
						value: signed(summary.monthly_cash_flow),
						tone: summary.monthly_cash_flow > 0 ? 'up' : undefined
					},
					{ label: 'Equity', value: money(summary.equity) },
					{ label: 'Rent / mo', value: money(summary.monthly_rent) }
				]
			: []
	);

	let phoneMetric = $state('yr');
	const PHONE_METRICS = [
		{ id: 'yr', label: '1Y' },
		{ id: 'cashFlow', label: 'Cash flow' },
		{ id: 'equity', label: 'Equity' }
	];
	const phoneDetail = (m) =>
		phoneMetric === 'yr'
			? cellOf('pct', m.yrPct)
			: phoneMetric === 'cashFlow'
				? { ...cellOf('signed', m.cashFlow), text: `${signed(m.cashFlow)}/mo` }
				: cellOf('money', m.equity);
	const rows = $derived(
		holdings.map((h) => {
			const detail = phoneDetail(h.metrics);
			return {
				id: h.id,
				image: h.image,
				title: h.title,
				city: h.sub,
				value: money(h.metrics.value),
				detail: detail.text,
				tone: detail.tone,
				points: h.metrics.trend ?? undefined,
				href: h.href
			};
		})
	);

	async function load() {
		loading = true;
		loadError = '';
		try {
			const body = await listPortfolio();
			properties = body?.properties ?? [];
			summary = body?.summary ?? null;
		} catch (err) {
			loadError = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (authKnown && signedIn) load();
	});

	$effect(() => {
		const id = page.url.searchParams.get('edit');
		const found = id ? properties.find((p) => p.id === id) : null;
		if (found) openForm(found);
	});

	$effect(() => {
		if (!prefill || !authKnown || !signedIn) return;
		openForm(null, prefill);
		onprefilled?.();
	});

	function openForm(property = null, start = null) {
		editingId = property?.id ?? '';
		draft = property ? toDraft(property) : { ...emptyDraft(), ...(start ?? {}) };
		marketLabel = markets.find((m) => m.code === draft.market)?.name ?? NO_MARKET;
		typeLabel = propertyTypes.find((t) => t.id === draft.type)?.name ?? typeLabels[0];
		formError = '';
		submitted = false;
		formOpen = true;
	}

	function closeForm() {
		formOpen = false;
		editingId = '';
		if (page.url.searchParams.has('edit'))
			goto('/vault?tab=doors', { replace: true, reset: false });
	}

	async function save(event) {
		event.preventDefault();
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
			if (editingId) await editProperty(editingId, draft);
			else await addProperty(draft);
			closeForm();
			await load();
		} catch (err) {
			formError = err.message;
		} finally {
			saving = false;
		}
	}

	async function remove() {
		if (
			!editingId ||
			!(await confirmer.ask({
				title: `Remove ${draft.name || 'this property'}?`,
				message: 'It comes off your portfolio and your totals.',
				confirmLabel: 'Remove'
			}))
		)
			return;
		saving = true;
		try {
			await removeProperty(editingId);
			closeForm();
			await load();
		} catch (err) {
			formError = err.message;
		} finally {
			saving = false;
		}
	}

	const confirmer = createConfirm();
	const firstProperty = $derived(formOpen && !properties.length && !loading && !loadError);
</script>

<div class="doors">
	{#if !authKnown}
		<Skeleton kind="block" height="12rem" label="Loading your portfolio" />
	{:else if !signedIn}
		<EmptyState
			icon="briefcase"
			title="Sign in to build your portfolio"
			note="Add the homes you own with their rent, mortgage and costs. Only you can see them."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<div
			class="portfolio__layout"
			class:portfolio__layout--form={formOpen && !firstProperty}
			class:portfolio__layout--solo={firstProperty}
		>
			<div class="portfolio__column" hidden={firstProperty}>
				{#if loading && !properties.length}
					<Skeleton kind="block" height="10rem" label="Loading your portfolio" />
				{:else if loadError}
					<EmptyState icon="info" title="Your portfolio didn’t load" note={loadError}>
						{#snippet action()}
							<Button variant="outline" onclick={load}>Try again</Button>
						{/snippet}
					</EmptyState>
				{:else}
					{#if properties.length && summary}
						<section class="portfolio__summary" aria-label="Summary">
							<span class="portfolio__eyebrow">Estimated value</span>
							<span class="portfolio__equity">{money(totals.value)}</span>
							<span class="portfolio__trend" class:portfolio__trend--up={headlineUp}
								>{headline}</span
							>
						</section>
						{#if chart}
							<Card padding="2rem">
								<div class="portfolio__card">
									<TrendChart
										title="My doors"
										value={money(chart.last)}
										change={chart.change}
										up={chart.up}
										points={chart.points}
										tips={chart.tips}
										yTicks={chart.yTicks}
										xTicks={chart.xTicks}
										label="Portfolio value, {range}"
									/>
									<SegmentedControl
										label="Period"
										size="small"
										options={RANGES}
										active={range}
										onchange={(id) => (range = id)}
									/>
								</div>
							</Card>
						{/if}
						<StatStrip stats={stats.filter((s) => s.label !== 'Equity')} />
						<section class="portfolio__holdings" aria-label="Holdings">
							<div class="portfolio__holdings-head">
								<div class="portfolio__holdings-title">
									<h2 class="portfolio__head">Holdings</h2>
									<span class="portfolio__eyebrow" aria-live="polite">{sortNote}</span>
								</div>
								<div class="portfolio__views">
									<SegmentedControl
										label="Columns"
										options={VIEWS}
										active={view}
										onchange={(id) => (view = id)}
									/>
								</div>
							</div>
							<div class="portfolio__table">
								<HoldingsTable
									{columns}
									rows={tableRows}
									totals={tableTotals}
									{sort}
									onsort={(key) => (sortState = nextSort(sort, key))}
								/>
							</div>
							<div class="portfolio__list">
								<SegmentedControl
									label="Show"
									size="small"
									options={PHONE_METRICS}
									active={phoneMetric}
									onchange={(id) => (phoneMetric = id)}
								/>
								<PortfolioList
									size={64}
									properties={rows}
									addLabel="Add another property"
									onadd={() => openForm()}
								/>
							</div>
							{#if sourceDate}
								<span class="portfolio__eyebrow">Your entries · {sourceDate}</span>
							{/if}
						</section>
						<div class="portfolio__pair-cards">
							<Card padding="2rem">
								<div class="portfolio__card">
									<h2 class="portfolio__head">Snapshot</h2>
									<FigureList {figures} />
								</div>
							</Card>
							{#if allocation.length}
								<Card padding="2rem">
									<div class="portfolio__card">
										<h2 class="portfolio__head">Where your money sits</h2>
										<AllocationBar parts={allocation} />
									</div>
								</Card>
							{/if}
						</div>
					{:else}
						<PortfolioList
							size={64}
							properties={rows}
							addLabel="Add your first property"
							onadd={() => openForm()}
						/>
					{/if}
				{/if}
			</div>

			{#if formOpen}
				<div class="portfolio__form-card">
					<Card>
						<form class="portfolio__form" onsubmit={save}>
							<h2 class="portfolio__head">{editingId ? 'Edit property' : 'Add a property'}</h2>
							<Input
								label="Name"
								error={fieldErrors.name}
								placeholder="Mesa ranch"
								bind:value={draft.name}
							/>
							<Input
								label="Address"
								error={fieldErrors.address}
								placeholder="1420 W Main St, Mesa, AZ (optional)"
								bind:value={draft.address}
							/>
							<Input
								label="Purchased on"
								error={fieldErrors.purchased_on}
								placeholder="2024-03-12"
								bind:value={draft.purchased_on}
							/>
							<div class="portfolio__pair">
								<Input
									label="City"
									error={fieldErrors.city}
									placeholder="Mesa"
									bind:value={draft.city}
								/>
								<Select label="Market" options={marketLabels} bind:value={marketLabel} />
							</div>
							<div class="portfolio__pair">
								<Select label="Type" options={typeLabels} bind:value={typeLabel} />
								<Input
									label="Units"
									error={fieldErrors.units}
									inputmode="numeric"
									placeholder="1"
									bind:value={draft.units}
								/>
							</div>

							<h3 class="portfolio__sub">Every month</h3>
							<div class="portfolio__pair">
								<Input
									label="Rent"
									error={fieldErrors.monthly_rent}
									inputmode="decimal"
									placeholder="$1,850"
									bind:value={draft.monthly_rent}
								/>
								<Input
									label="Mortgage"
									error={fieldErrors.monthly_mortgage}
									inputmode="decimal"
									placeholder="$1,350"
									bind:value={draft.monthly_mortgage}
								/>
							</div>
							<Input
								label="Taxes, insurance, HOA, repairs, management"
								error={fieldErrors.monthly_expenses}
								inputmode="decimal"
								placeholder="$450"
								bind:value={draft.monthly_expenses}
							/>

							<h3 class="portfolio__sub">What it’s worth</h3>
							<div class="portfolio__pair">
								<Input
									label="Purchase price"
									error={fieldErrors.purchase_price}
									inputmode="decimal"
									placeholder="$325,000"
									bind:value={draft.purchase_price}
								/>
								<Input
									label="Value today"
									error={fieldErrors.current_value}
									inputmode="decimal"
									placeholder="$360,000"
									bind:value={draft.current_value}
								/>
							</div>
							<Input
								label="Loan balance"
								error={fieldErrors.loan_balance}
								inputmode="decimal"
								placeholder="$255,000"
								bind:value={draft.loan_balance}
							/>

							<p class="portfolio__preview" class:portfolio__preview--up={previewCashFlow > 0}>
								Clears <b>{signed(previewCashFlow)}</b> a month
							</p>
							{#if formError}<p class="portfolio__error" role="alert">{formError}</p>{/if}

							<div class="portfolio__actions">
								<Button variant="primary" type="submit" disabled={saving}>
									{editingId ? 'Save changes' : 'Add property'}
								</Button>
								<Button variant="tertiary" onclick={closeForm} disabled={saving}>Cancel</Button>
								{#if editingId}
									<Button variant="link" onclick={remove} disabled={saving}>Remove</Button>
								{/if}
							</div>
						</form>
					</Card>
				</div>
			{/if}
		</div>
	{/if}
</div>

<ConfirmDialog
	bind:open={confirmer.open}
	{...confirmer.options}
	onconfirm={confirmer.confirm}
	oncancel={confirmer.cancel}
/>

<style>
	.portfolio__layout {
		display: grid;
		gap: 2rem;
		align-items: start;
	}
	@media (min-width: 64rem) {
		.portfolio__layout--form {
			grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
		}
	}
	.portfolio__layout--solo {
		grid-template-columns: minmax(0, 1fr);
	}
	.portfolio__column[hidden] {
		display: none;
	}
	.portfolio__form-card {
		min-width: 0;
		width: 100%;
		max-width: 44rem;
	}
	.portfolio__layout--form .portfolio__form-card {
		max-width: none;
		position: sticky;
		top: 1rem;
	}
	.portfolio__column :global(.rt-portfolio) {
		border-top: 0;
	}
	.portfolio__column {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.portfolio__summary {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.portfolio__eyebrow {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.portfolio__equity {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.portfolio__trend {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.portfolio__trend--up {
		color: var(--rt-up);
	}
	.portfolio__holdings {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.portfolio__holdings-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
	}
	.portfolio__holdings-title {
		display: flex;
		flex-direction: column;
	}
	.portfolio__views {
		width: min(26rem, 100%);
	}
	.portfolio__list {
		display: block;
	}
	.portfolio__table {
		display: none;
	}
	@media (min-width: 48rem) {
		.portfolio__table {
			display: block;
		}
		.portfolio__list {
			display: none;
		}
	}
	.portfolio__pair-cards {
		display: grid;
		gap: 2rem;
		align-items: stretch;
	}
	@media (min-width: 48rem) {
		.portfolio__pair-cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.portfolio__card {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
	.portfolio__form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.portfolio__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.portfolio__sub {
		margin: 0.75rem 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	.portfolio__pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.75rem;
	}
	.portfolio__preview {
		margin: 0.5rem 0 0;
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
		gap: 0.75rem;
	}
</style>
