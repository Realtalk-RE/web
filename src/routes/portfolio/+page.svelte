<script>
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
	import { getDeal, setStage, takeVaultDraft } from '#lib/vault/deals.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import AllocationBar from '#lib/components/AllocationBar/AllocationBar.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import PortfolioCity from '#lib/components/PortfolioCity/PortfolioCity.svelte';
	import HomesWorld from '#lib/portfolio/HomesWorld.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { createConfirm } from '#lib/components/ConfirmDialog/confirm.svelte.js';
	import { featureOn } from '#lib/features.js';
	import { getPortfolioMode, setPortfolioMode } from '#lib/portfolio/guest.js';
	import { VALUE_FIELD, returnPath } from '#lib/portfolio/edit.js';
	import {
		RANGES,
		allocationOf,
		chartCoverage,
		chartOf,
		cityOf,
		citySummary,
		coverageNote,
		money
	} from '#lib/portfolio/holdings.js';
	import AddChooser from '#lib/doors/AddChooser.svelte';
	import DoorList from '#lib/doors/DoorList.svelte';
	import DoorWizard from '#lib/doors/DoorWizard.svelte';
	import ExpensesForm from '#lib/doors/ExpensesForm.svelte';
	import ImportFile from '#lib/doors/ImportFile.svelte';
	import ImportFill from '#lib/doors/ImportFill.svelte';
	import ImportReview from '#lib/doors/ImportReview.svelte';
	import { draftFromDeal } from '#lib/doors/fromDeal.js';
	import { hasBasics, openFile } from '#lib/doors/importer.js';
	import { ADD, ADD_NEW, IMPORT, IMPORT_FILL, LIST, OPTIMIZE } from '#lib/doors/links.js';
	import { countOf, totalsFor } from '#lib/doors/numbers.js';
	import { draftFrom, houseFrom, houseFromProperty } from '#lib/doors/record.js';
	import {
		loadDoors,
		ownerOf,
		removeHouse,
		saveHouse,
		savesDetailsToAccount
	} from '#lib/doors/save.js';
	import { keepSheet, linkRows } from '#lib/doors/sheet.js';
	import { FULL_MESSAGE, keepSheets, readShelf } from '#lib/doors/store.js';

	const CARD_PADDING = 'clamp(0.75rem, 3vw, 1rem)';
	const MISSING_PROPERTY = 'That property isn’t in your doors.';

	const ctx = useClerkContext();
	const userId = $derived(ctx.auth.userId ?? '');
	const authKnown = $derived(ctx.isLoaded);

	const MODES = [
		{ id: 'demo', label: 'Demo portfolio' },
		{ id: 'mine', label: 'My portfolio' }
	];
	const NEW_PORTFOLIO = [{ id: 'new', label: 'Create new portfolio' }];

	let mode = $state('');
	const demo = $derived(mode === 'demo');
	const pageTitle = $derived(MODES.find((m) => m.id === mode)?.label ?? 'Portfolio');

	let properties = $state([]);
	let houses = $state([]);
	let sheets = $state([]);
	let loading = $state(true);
	let loaded = $state(false);
	let loadError = $state('');
	let notice = $state('');
	let busy = $state(false);
	const saving = $derived(busy || !authKnown);
	let problem = $state('');
	let session = $state(null);
	let closedDeal = $state(null);
	let celebrate = $state(0);
	let townExpanded = $state(false);

	const params = $derived(page.url.searchParams);
	const screen = $derived.by(() => {
		if (params.has('import')) {
			if (!session) return 'import';
			return params.get('import') === 'fill' ? 'fill' : 'review';
		}
		if (params.has('add')) return params.get('add') === 'choose' ? 'choose' : 'new';
		if (params.has('edit')) return 'edit';
		if (params.has('expenses')) return 'expenses';
		return 'list';
	});
	const targetId = $derived(params.get('edit') ?? params.get('expenses') ?? '');
	const target = $derived(houses.find((house) => house.id === targetId) ?? null);
	const dealId = $derived(params.get('add') === 'deal' ? (params.get('deal') ?? '') : '');
	const start = $derived.by(() => {
		if (closedDeal) return closedDeal;
		const deal = dealId ? getDeal(dealId) : null;
		return deal ? draftFromDeal(deal) : null;
	});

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
	const allocation = $derived(allocationOf(properties, (p) => p.market));
	const sourceDate = $derived(
		properties.length
			? new Date(Math.max(...properties.map((p) => Date.parse(p.updated_at)))).toLocaleDateString(
					'en-US',
					{ month: 'short', day: 'numeric', year: 'numeric' }
				)
			: ''
	);
	const cityHomes = $derived(cityOf(properties));
	const cityTotals = $derived(citySummary(properties, totalsFor(houses)));
	const pending = $derived(!authKnown || !mode || (loading && !properties.length));
	const unfinished = $derived(
		session?.sheet ? session.list.filter((found) => !found.duplicate).length : 0
	);
	const savedWhere = $derived(
		demo || !houses.length || savesDetailsToAccount(userId)
			? ''
			: userId
				? 'Your main numbers are saved to your account. Loan details, photos and your spreadsheet are saved on this device only for now.'
				: 'Your properties are saved on this device only until you sign in.'
	);

	async function load() {
		loading = true;
		loadError = '';
		const asked = `${mode}|${userId}`;
		try {
			const found = await loadDoors({ demo, userId });
			if (asked !== `${mode}|${userId}`) return;
			({ properties, houses, sheets } = found);
			loaded = true;
		} catch (err) {
			loadError = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (authKnown && !mode) mode = getPortfolioMode(userId ? 'mine' : 'demo');
	});

	$effect(() => {
		if (!authKnown || !mode) return;
		void userId;
		load();
	});

	onMount(() => {
		const basics = takeVaultDraft();
		if (!basics) return;
		const numbers = Object.fromEntries(
			['purchase_price', 'current_value', 'loan_balance', 'monthly_rent', 'monthly_mortgage'].map(
				(key) => [key, Number(basics[key]) || 0]
			)
		);
		closedDeal = draftFrom(houseFromProperty({ ...basics, ...numbers, id: '', units: 1 }));
		goto(ADD_NEW, { replace: true });
	});

	$effect(() => {
		if (screen === 'list' || !mode || !demo) return;
		untrack(() => changeMode('mine'));
	});

	$effect(() => {
		if (!loaded || loading || demo || target || !['edit', 'expenses'].includes(screen)) return;
		untrack(() => {
			notice = MISSING_PROPERTY;
			goto(LIST, { replace: true });
		});
	});

	$effect(() => {
		void screen;
		untrack(() => {
			problem = '';
			if (screen !== 'list') notice = '';
			if (screen !== 'new') closedDeal = null;
		});
	});

	function changeMode(next) {
		if (next === mode) return;
		notice = '';
		loaded = false;
		properties = [];
		houses = [];
		mode = next;
		setPortfolioMode(next);
	}

	function startMine() {
		changeMode('mine');
		goto(ADD);
	}

	function openAdd() {
		townExpanded = false;
		goto(ADD);
	}

	async function leave(message = '') {
		await goto(returnPath(params) || LIST);
		notice = message;
	}

	async function save(house) {
		busy = true;
		problem = '';
		const added = !house.id;
		try {
			const { warning } = await saveHouse(house, userId);
			if (dealId) setStage(dealId, 'vault');
			await leave(warning || (added ? `${house.address} added to My doors.` : ''));
			await load();
			if (added) celebrate += 1;
		} catch (err) {
			problem = err.message;
		} finally {
			busy = false;
		}
	}

	const confirmer = createConfirm();

	async function remove() {
		const doomed = target;
		const sure = await confirmer.ask({
			title: `Delete ${doomed.address}?`,
			message: 'This can’t be undone.',
			confirmLabel: 'Delete'
		});
		if (!sure || busy) return;
		busy = true;
		try {
			await removeHouse(doomed.id, userId);
			await goto(LIST);
			await load();
		} catch (err) {
			problem = err.message;
		} finally {
			busy = false;
		}
	}

	function takeFile(text, name) {
		const opened = openFile(text, name, houses);
		if (opened.error) return opened.error;
		session = opened.session;
		window.scrollTo({ top: 0 });
		return '';
	}

	function newSheet(imported) {
		const sheet = keepSheet(imported);
		const taken = new Set(sheets.map(({ name }) => name));
		let copy = 1;
		while (taken.has(copy > 1 ? `${sheet.name} (${copy})` : sheet.name)) copy += 1;
		return copy > 1 ? { ...sheet, name: `${sheet.name} (${copy})` } : sheet;
	}

	async function addImported() {
		busy = true;
		problem = '';
		const imported = $state.snapshot(session);
		const added = new Set();
		let sheet = imported.sheet ?? newSheet(imported);
		let failure = '';
		let full = false;
		for (const [i, found] of imported.list.entries()) {
			if (found.duplicate || !hasBasics(found)) continue;
			try {
				const { house, warning } = await saveHouse(houseFrom(found.draft), userId);
				if (house.id) sheet = linkRows(sheet, found, house.id);
				full ||= !!warning;
				added.add(i);
			} catch (err) {
				failure = `${found.draft.address}: ${err.message}`;
				break;
			}
		}
		if (added.size) {
			const owner = ownerOf(userId);
			const others = readShelf(owner).sheets.filter(({ name }) => name !== sheet.name);
			full ||= !keepSheets(owner, [...others, sheet]);
		}
		const left = imported.list.filter((found, i) => !found.duplicate && !added.has(i));
		await leave(
			[`${countOf(added.size)} added to My doors.`, failure, full ? FULL_MESSAGE : '']
				.filter(Boolean)
				.join(' ')
		);
		session = left.length
			? { ...imported, list: left, touched: true, sheet: added.size ? sheet : null }
			: null;
		await load();
		busy = false;
	}

	async function changeSheet(at, sheet, house) {
		busy = true;
		try {
			await saveHouse(house, userId);
			const next = $state
				.snapshot(sheets)
				.map((old, i) => (i === at ? $state.snapshot(sheet) : old));
			if (!keepSheets(ownerOf(userId), next)) return FULL_MESSAGE;
			houses = houses.map((old) => (old.id === house.id ? house : old));
			sheets = next;
			await load();
			return '';
		} catch (err) {
			return err.message;
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>My doors · RealTalk</title></svelte:head>

{#snippet skeleton()}
	<SkeletonGroup label="Loading your portfolio">
		<DoorList loading editable={!demo} />
		<div class="portfolio__overview">
			<div class="portfolio__trend-column">
				<div class="portfolio__summary">
					<h2 class="portfolio__value"><Skeleton width="11rem" /></h2>
					<p class="portfolio__change"><Skeleton width="10rem" /></p>
				</div>
				<div class="portfolio__card portfolio__chart">
					<TrendChart bleed loading />
					<SegmentedControl fit label="Period" size="small" options={RANGES} active={range} />
				</div>
			</div>
			<div class="portfolio__town">
				<HomesWorld loading summary={cityTotals} shareable={mode === 'mine'} onadd={openAdd} />
				<div class="portfolio__allocation">
					<Card padding={CARD_PADDING} plainOnPhone flat>
						<div class="portfolio__card">
							<h2 class="portfolio__head">Value by city</h2>
							<AllocationBar loading />
						</div>
					</Card>
				</div>
			</div>
		</div>
	</SkeletonGroup>
{/snippet}

<PageSheet title="Deal funnel" ruled={false}>
	{#snippet toolbar()}
		<div class="portfolio__toolbar">
			<FunnelTabs active="doors" />
			<SortMenu
				label="Portfolio"
				options={MODES}
				actions={demo ? NEW_PORTFOLIO : []}
				value={mode}
				onchange={changeMode}
				onaction={startMine}
			/>
		</div>
	{/snippet}
	{#snippet action()}
		{#if featureOn('optimize') && houses.length && !demo}
			<Button size="compact" href={OPTIMIZE}>Optimize my portfolio</Button>
		{/if}
	{/snippet}

	{#if screen === 'choose'}
		<AddChooser {houses} importing={!!session} />
	{:else if screen === 'import'}
		<ImportFile onfile={takeFile} />
	{:else if screen === 'review'}
		<ImportReview
			{session}
			{houses}
			{saving}
			{problem}
			onchange={(next) => (session = next)}
			onrestart={() => (session = null)}
			onfill={() => goto(IMPORT_FILL)}
			onadd={addImported}
		/>
	{:else if screen === 'fill'}
		<ImportFill
			bind:session
			{saving}
			{problem}
			onback={() => goto(IMPORT)}
			onfinish={addImported}
		/>
	{:else if screen === 'new'}
		{#key start}
			<DoorWizard {start} {saving} {problem} onsave={save} onleave={() => goto(ADD)} />
		{/key}
	{:else if screen === 'edit' && target}
		{#key targetId}
			<DoorWizard
				house={target}
				startStep={params.get('step') ?? 'house'}
				focusField={params.get('field') === VALUE_FIELD ? 'value' : ''}
				{saving}
				{problem}
				onsave={save}
				onleave={() => leave()}
				ondelete={remove}
			/>
		{/key}
	{:else if screen === 'expenses' && target}
		<ExpensesForm house={target} {saving} {problem} onsave={save} onleave={() => leave()} />
	{:else if pending}
		{@render skeleton()}
	{:else if loadError}
		<EmptyState icon="info" title="Your doors didn’t load" note={loadError}>
			{#snippet action()}
				<Button variant="outline" onclick={load}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else if properties.length}
		<DoorList
			{houses}
			{sheets}
			{saving}
			{notice}
			{unfinished}
			editable={!demo}
			onsheet={changeSheet}
		/>
		{#if savedWhere}<p class="portfolio__eyebrow">{savedWhere}</p>{/if}
		<div class="portfolio__overview">
			<div class="portfolio__trend-column">
				{#if chart}
					<div class="portfolio__summary">
						<h2 class="portfolio__value">{money(chart.last)}</h2>
						<p class="portfolio__change" class:portfolio__change--up={chart.up}>
							{chart.change}
						</p>
					</div>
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
							fit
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
			</div>
			<div class="portfolio__town">
				<HomesWorld
					bind:expanded={townExpanded}
					properties={cityHomes}
					holdings={properties}
					summary={cityTotals}
					source={sourceDate ? `Your entries · ${sourceDate}` : ''}
					shareable={mode === 'mine'}
					onadd={openAdd}
					onopen={(id) => goto(`/doors/${id}`)}
				/>
				{#if allocation.length}
					<div class="portfolio__allocation">
						<Card padding={CARD_PADDING} plainOnPhone flat>
							<div class="portfolio__card">
								<h2 class="portfolio__head">Value by city</h2>
								<AllocationBar parts={allocation} />
							</div>
						</Card>
					</div>
				{/if}
			</div>
		</div>
	{:else}
		{#if notice}<p class="portfolio__notice" role="status">{notice}</p>{/if}
		<PortfolioCity summary={{ title: 'No properties yet' }} {celebrate} onadd={openAdd} />
		<PortfolioList size={64} properties={[]} addLabel="Add your first property" onadd={openAdd} />
		<div class="portfolio__sample">
			<Button href={IMPORT}>Import portfolio</Button>
			<Button variant="outline" onclick={() => changeMode('demo')}>See the demo portfolio</Button>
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
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.portfolio__chart :global(.rt-trend-chart__head) {
		display: none;
	}
	.portfolio__town :global(.rt-allocation__label) {
		overflow-wrap: anywhere;
	}
	.portfolio__town :global(.rt-allocation__legend li) {
		flex-wrap: wrap;
	}
	.portfolio__town :global(.rt-allocation__legend .rt-allocation__label) {
		flex-basis: 4rem;
		min-width: 4rem;
	}
	.portfolio__town :global(.rt-allocation__legend .rt-allocation__share) {
		margin-left: auto;
	}
	.portfolio__summary {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.portfolio__value {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.portfolio__change {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.portfolio__change--up {
		color: var(--rt-up);
	}
	.portfolio__notice {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.portfolio__eyebrow {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.portfolio__overview {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
		align-items: start;
		padding-top: var(--rt-space-5);
	}
	.portfolio__trend-column,
	.portfolio__town {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.portfolio__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.portfolio__head {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.portfolio__confirm :global(.rt-confirm__title) {
		overflow-wrap: anywhere;
	}
	.portfolio__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	@media (max-width: 767px) {
		.portfolio__allocation {
			display: none;
		}
		.portfolio__chart :global(.rt-segmented .rt-segmented__option) {
			flex: 1;
			padding: 0 var(--rt-space-1);
		}
	}
	@media (min-width: 768px) {
		.portfolio__chart :global(.rt-segmented) {
			width: fit-content;
		}
	}
	@media (min-width: 1024px) {
		.portfolio__overview {
			grid-template-columns: minmax(0, 1fr) 20rem;
			column-gap: var(--rt-space-6);
		}
		.portfolio__chart {
			min-width: 0;
		}
	}
</style>
