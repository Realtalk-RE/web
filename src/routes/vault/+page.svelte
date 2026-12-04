<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Doors from '#lib/vault/Doors.svelte';
	import { takeVaultDraft } from '#lib/vault/deals.js';

	// The properties a member owns, under their account. Deals they're still working to get
	// are in the Deal Funnel (/funnel); "Add to my Vault" there opens the add form here, filled in.
	let doorDraft = $state(null);
	onMount(() => (doorDraft = takeVaultDraft()));
</script>

<Seo title="My Vault" noindex />

<PageSheet title="My Vault" intro="The properties you own, with their value, rent and cash flow.">
	<Doors prefill={doorDraft} onprefilled={() => (doorDraft = null)} />
</PageSheet>
