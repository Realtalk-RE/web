<script>
	import { ESTIMATORS } from '#lib/nav.js';
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { onMount } from 'svelte';
	import Seo from '#lib/Seo.svelte';
	import ActionTile from '#lib/components/ActionTile/ActionTile.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import EstimateForm from '#lib/estimators/EstimateForm.svelte';
	import HomeCard from '#lib/estimators/HomeCard.svelte';
	import HomeDetails from '#lib/estimators/HomeDetails.svelte';
	import SheetFrame from '#lib/estimators/SheetFrame.svelte';
	import { TYPES } from '#lib/estimators/estimate.js';
	import {
		homeName,
		listHomes,
		storeHomes,
		withEstimate,
		withoutHome
	} from '#lib/estimators/homes.js';

	let homes = $state.raw([]);
	let ready = $state(false);
	let open = $state(false);
	let step = $state('choose');
	let type = $state('rent');
	let homeId = $state('');
	let saveFailed = $state(false);
	let removing = $state(false);

	const home = $derived(homes.find(({ id }) => id === homeId));
	const count = $derived(`${homes.length} ${homes.length === 1 ? 'home' : 'homes'} saved`);

	onMount(() => {
		homes = listHomes();
		ready = true;
	});

	function show(next, id = '') {
		step = next;
		homeId = id;
		saveFailed = false;
		open = true;
	}

	function estimate(nextType, id = '') {
		type = nextType;
		show('form', id);
	}

	const close = () => (open = false);

	function save(entry) {
		const next = withEstimate(homes, {
			...entry,
			id: crypto.randomUUID(),
			at: new Date().toISOString()
		});
		saveFailed = !storeHomes(next);
		if (saveFailed) return;
		homes = next;
		close();
	}

	function remove() {
		const next = withoutHome(homes, homeId);
		if (!storeHomes(next)) return;
		homes = next;
		close();
	}
</script>

<Seo
	title="Estimates"
	description="Estimate a home’s rent, running costs, value and repairs, and keep the numbers together for each home."
/>

{#snippet newEstimate()}
	<Button size="small" onclick={() => show('choose')}>
		<Icon name="plus" size={16} /> New estimate
	</Button>
{/snippet}

<main class="estimates">
	<SubMenu items={ESTIMATORS} active="estimates" label="Estimates" />
	<header class="estimates__head">
		<div>
			<SectionHead title="Estimates" level={1} size="display" />
			{#if homes.length}<p>{count} on this device</p>{/if}
		</div>
		{#if homes.length}{@render newEstimate()}{/if}
	</header>
	{#if homes.length}
		<div class="estimates__homes">
			{#each homes as saved (saved.id)}
				<HomeCard
					home={saved}
					onopen={() => show('home', saved.id)}
					onestimate={(id) => estimate(id, saved.id)}
				/>
			{/each}
		</div>
	{:else if ready}
		<EmptyState
			icon="home"
			title="No estimates yet"
			note="Estimate the rent, expenses, value or repairs on a home and it’s saved here."
			action={newEstimate}
		/>
	{/if}
</main>

<Sheet bind:open label="Estimate">
	{#if step === 'choose'}
		<SheetFrame title="What do you want to estimate?" onclose={close}>
			<div class="estimates__types">
				{#each TYPES as { id, label, note, icon } (id)}
					<ActionTile {icon} value={label} {note} onclick={() => estimate(id)} />
				{/each}
			</div>
		</SheetFrame>
	{:else if step === 'form'}
		<EstimateForm
			{type}
			{homes}
			{homeId}
			{saveFailed}
			onback={() => (home ? show('home', homeId) : show('choose'))}
			onclose={close}
			onsave={save}
		/>
	{:else if home}
		<HomeDetails
			{home}
			onclose={close}
			onestimate={(id) => estimate(id, home.id)}
			onremove={() => (removing = true)}
		/>
	{/if}
</Sheet>

<ConfirmDialog
	bind:open={removing}
	title="Remove {home ? homeName(home) : 'this home'}?"
	message="Its saved estimates go too."
	confirmLabel="Remove"
	onconfirm={remove}
/>

<style>
	.estimates {
		--rt-body-size: var(--rt-paragraph-small-size);
		--rt-body-line: var(--rt-paragraph-small-line);
		--rt-body-tracking: var(--rt-paragraph-small-tracking);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		max-width: 76rem;
		margin: 0 auto;
		padding: var(--rt-space-5) var(--rt-gutter) var(--rt-space-8);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.estimates__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.estimates__head p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.estimates__homes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(24rem, 100%), 1fr));
		gap: var(--rt-space-3);
	}
	.estimates__types {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	@media (max-width: 767px) {
		.estimates {
			--rt-bleed: var(--rt-gutter);
			padding-top: var(--rt-space-2);
			--rt-display-size: var(--rt-h4-size);
			--rt-display-line: var(--rt-h4-line);
			--rt-display-tracking: var(--rt-h4-tracking);
		}
	}
</style>
