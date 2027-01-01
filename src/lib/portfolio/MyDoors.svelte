<script>
	import { onMount, untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInKnown } from '#lib/signInState.js';
	import { getDeal, setStage, takeVaultDraft } from '#lib/vault/deals.js';
	import AllocationBar from '#lib/components/AllocationBar/AllocationBar.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import Glance from '#lib/portfolio/Glance.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { createConfirm } from '#lib/components/ConfirmDialog/confirm.svelte.js';
	import { featureOn } from '#lib/features.js';
	import { getPortfolioMode, setPortfolioMode } from '#lib/portfolio/guest.js';
	import { VALUE_FIELD, returnPath } from '#lib/portfolio/edit.js';
	import { allocationOf } from '#lib/portfolio/holdings.js';
	import AddChooser from '#lib/doors/AddChooser.svelte';
	import DoorList from '#lib/doors/DoorList.svelte';
	import DoorWizard from '#lib/doors/DoorWizard.svelte';
	import ExpensesForm from '#lib/doors/ExpensesForm.svelte';
	import ImportFile from '#lib/doors/ImportFile.svelte';
	import ImportFill from '#lib/doors/ImportFill.svelte';
	import ImportReview from '#lib/doors/ImportReview.svelte';
	import { FUTURE_CITIES } from '#lib/doors/future.js';
	import { draftFromDeal } from '#lib/doors/fromDeal.js';
	import { hasBasics, openFile } from '#lib/doors/importer.js';
	import {
		ADD,
		ADD_NEW,
		IMPORT,
		IMPORT_FILL,
		LIST,
		OPTIMIZE,
		MORE_LOANS
	} from '#lib/doors/links.js';
	import { countOf } from '#lib/doors/numbers.js';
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
	const authKnown = $derived(signInKnown(ctx));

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
	let days = $state([]);
	let loading = $state(true);
	let loaded = $state(false);
	let loadError = $state('');
	let notice = $state('');
	let busy = $state(false);
	const saving = $derived(busy || !authKnown);
	let problem = $state('');
	let session = $state(null);
	let closedDeal = $state(null);

	const FOCUS_FIELDS = [VALUE_FIELD, 'use', MORE_LOANS];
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

	const tracked = $derived(
		demo
			? properties
			: properties.map((p) => (p.value_source === 'simulated' ? { ...p, history: [] } : p))
	);
	const allocation = $derived(allocationOf(properties, (p) => p.market));
	const pending = $derived(!authKnown || !mode || (loading && !properties.length));
	const unfinished = $derived(
		session?.sheet ? session.list.filter((found) => !found.duplicate).length : 0
	);
	const savedWhere = $derived(
		demo || !houses.length || savesDetailsToAccount(userId)
			? ''
			: userId
				? 'Your main numbers are saved to your account. Asset types, loan details, photos and your spreadsheet are saved on this device only for now.'
				: 'Your properties are saved on this device only until you sign in.'
	);

	async function load() {
		loading = true;
		loadError = '';
		const asked = `${mode}|${userId}`;
		try {
			const found = await loadDoors({ demo, userId });
			if (asked !== `${mode}|${userId}`) return;
			({ properties, houses, sheets, days } = found);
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

	async function saveCard(house) {
		busy = true;
		try {
			const { warning } = await saveHouse(house, userId);
			await load();
			return warning;
		} catch (err) {
			return err.message;
		} finally {
			busy = false;
		}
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

{#snippet skeleton()}
	<SkeletonGroup label="Loading your portfolio">
		<Glance loading />
		<div class="portfolio__wide" data-past-aside>
			<DoorList loading editable={!demo} />
			<div class="portfolio__overview">
				<div class="portfolio__town">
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
		</div>
	</SkeletonGroup>
{/snippet}

<section class="portfolio" aria-label="My doors">
	<div class="portfolio__tools">
		<SortMenu
			label="Portfolio"
			options={MODES}
			actions={demo ? NEW_PORTFOLIO : []}
			value={mode}
			onchange={changeMode}
			onaction={startMine}
		/>
		{#if featureOn('optimize') && (houses.length || (loaded && screen === 'list'))}
			<Button size="compact" href={OPTIMIZE}>Optimize my portfolio</Button>
		{/if}
	</div>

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
				focusField={FOCUS_FIELDS.includes(params.get('field')) ? params.get('field') : ''}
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
	{:else}
		{#if notice}<p class="portfolio__notice" role="status">{notice}</p>{/if}
		<Glance {houses} {days} properties={tracked} title={pageTitle} />
		<div class="portfolio__wide" data-past-aside>
			<DoorList
				{houses}
				properties={tracked}
				{sheets}
				{saving}
				{unfinished}
				editable={!demo}
				onsheet={changeSheet}
				oncard={saveCard}
			/>
			{#if savedWhere}<p class="portfolio__eyebrow">{savedWhere}</p>{/if}
			<div class="portfolio__overview">
				<div class="portfolio__town">
					{#if allocation.length || !properties.length}
						<div class="portfolio__allocation">
							<Card padding={CARD_PADDING} plainOnPhone flat>
								<div class="portfolio__card">
									<h2 class="portfolio__head">Value by city</h2>
									<AllocationBar parts={properties.length ? allocation : FUTURE_CITIES} />
								</div>
							</Card>
						</div>
					{/if}
				</div>
			</div>
		</div>
		{#if !properties.length}
			<div class="portfolio__sample">
				<Button variant="outline" onclick={() => changeMode('demo')}>See the demo portfolio</Button>
			</div>
		{/if}
	{/if}
</section>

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
	.portfolio {
		--rt-bleed: var(--rt-gutter);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.portfolio__wide {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
		margin-right: calc(-1 * var(--past-aside, 0rem));
	}
	.portfolio__tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	@media (max-width: 767px) {
		.portfolio__overview {
			display: none;
		}
	}
</style>
