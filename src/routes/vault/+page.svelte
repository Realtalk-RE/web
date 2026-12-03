<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Seo from '#lib/Seo.svelte';
	import Deals from '#lib/vault/Deals.svelte';
	import Doors from '#lib/vault/Doors.svelte';

	const TABS = [
		{ id: 'deals', label: 'Deals' },
		{ id: 'doors', label: 'Doors' }
	];

	const tab = $derived(page.url.searchParams.get('tab') === 'doors' ? 'doors' : 'deals');
	let doorDraft = $state(null);

	function show(id) {
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		url.searchParams.delete('edit');
		goto(`${url.pathname}${url.search}`, { replaceState: true, noScroll: true, keepFocus: true });
	}

	function addToDoors(draft) {
		doorDraft = draft;
		show('doors');
	}
</script>

<Seo title="My Vault" noindex />

<PageSheet
	title="My Vault"
	intro="Deals you're working on, from first numbers to closing, and the doors you own."
>
	<div class="vault__tabs">
		<SegmentedControl options={TABS} active={tab} onchange={show} label="Vault" />
	</div>
	{#if tab === 'doors'}
		<Doors prefill={doorDraft} onprefilled={() => (doorDraft = null)} />
	{:else}
		<Deals onaddtodoors={addToDoors} />
	{/if}
</PageSheet>

<style>
	.vault__tabs {
		max-width: 20rem;
	}
</style>
