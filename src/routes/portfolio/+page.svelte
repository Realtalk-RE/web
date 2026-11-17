<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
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
	import {
		addProperty,
		editProperty,
		emptyDraft,
		listPortfolio,
		removeProperty,
		toDraft,
		toWholeDollars
	} from '#lib/portfolio/api.js';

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

	let marketLabel = $state(NO_MARKET);
	let typeLabel = $state(typeLabels[0]);

	const money = (n) => `$${Math.abs(n).toLocaleString('en-US')}`;
	const signed = (n) => `${n < 0 ? '−' : '+'}${money(n)}`;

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

	const rows = $derived(
		properties.map((p) => ({
			id: p.id,
			image: imageFor(p.type),
			title: p.name,
			city: [
				p.city,
				propertyTypes.find((t) => t.id === p.type)?.name,
				p.units > 1 ? `${p.units} units` : ''
			]
				.filter(Boolean)
				.join(' · '),
			value: `${signed(p.monthly_cash_flow)}/mo`,
			tone: p.monthly_cash_flow > 0 ? 'up' : undefined,
			href: `/portfolio?edit=${p.id}`
		}))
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

	function openForm(property = null) {
		editingId = property?.id ?? '';
		draft = property ? toDraft(property) : emptyDraft();
		marketLabel = markets.find((m) => m.code === draft.market)?.name ?? NO_MARKET;
		typeLabel = propertyTypes.find((t) => t.id === draft.type)?.name ?? typeLabels[0];
		formError = '';
		formOpen = true;
	}

	function closeForm() {
		formOpen = false;
		editingId = '';
		if (page.url.searchParams.has('edit')) goto('/portfolio', { replace: true, reset: false });
	}

	async function save(event) {
		event.preventDefault();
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
</script>

<svelte:head><title>My doors · RealTalk</title></svelte:head>

<PageSheet
	title="My doors"
	intro="Every home you own, what it rents for and what it clears each month."
>
	{#if !authKnown}
		<Skeleton kind="block" height="12rem" label="Loading your portfolio" />
	{:else if !signedIn}
		<EmptyState
			icon="briefcase"
			title="Sign in to build your portfolio"
			note="Add the homes you own with their rent, mortgage and costs. Only you can see them."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto('/auth')}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<div class="portfolio__layout" class:portfolio__layout--form={formOpen}>
			<div class="portfolio__column">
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
							<span class="portfolio__eyebrow">Equity</span>
							<span class="portfolio__equity">{money(summary.equity)}</span>
							<span
								class="portfolio__trend"
								class:portfolio__trend--up={summary.monthly_cash_flow > 0}
								>{signed(summary.monthly_cash_flow)} a month</span
							>
						</section>
						<StatStrip stats={stats.filter((s) => s.label !== 'Equity')} />
					{/if}
					<PortfolioList
						size={64}
						properties={rows}
						addLabel={properties.length ? 'Add another property' : 'Add your first property'}
						onadd={() => openForm()}
					/>
				{/if}
			</div>

			{#if formOpen}
				<Card>
					<form class="portfolio__form" onsubmit={save}>
						<h2 class="portfolio__head">{editingId ? 'Edit property' : 'Add a property'}</h2>
						<Input label="Name" placeholder="Mesa ranch" bind:value={draft.name} />
						<Input label="Address" placeholder="Optional" bind:value={draft.address} />
						<div class="portfolio__pair">
							<Input label="City" placeholder="Mesa" bind:value={draft.city} />
							<Select label="Market" options={marketLabels} bind:value={marketLabel} />
						</div>
						<div class="portfolio__pair">
							<Select label="Type" options={typeLabels} bind:value={typeLabel} />
							<Input label="Units" inputmode="numeric" bind:value={draft.units} />
						</div>

						<h3 class="portfolio__sub">Every month</h3>
						<div class="portfolio__pair">
							<Input
								label="Rent"
								inputmode="decimal"
								placeholder="$0"
								bind:value={draft.monthly_rent}
							/>
							<Input
								label="Mortgage"
								inputmode="decimal"
								placeholder="$0"
								bind:value={draft.monthly_mortgage}
							/>
						</div>
						<Input
							label="Taxes, insurance, HOA, repairs, management"
							inputmode="decimal"
							placeholder="$0"
							bind:value={draft.monthly_expenses}
						/>

						<h3 class="portfolio__sub">What it’s worth</h3>
						<div class="portfolio__pair">
							<Input
								label="Purchase price"
								inputmode="decimal"
								placeholder="$0"
								bind:value={draft.purchase_price}
							/>
							<Input
								label="Value today"
								inputmode="decimal"
								placeholder="$0"
								bind:value={draft.current_value}
							/>
						</div>
						<Input
							label="Loan balance"
							inputmode="decimal"
							placeholder="$0"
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
			{/if}
		</div>
	{/if}
</PageSheet>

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
