<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Deals from '#lib/vault/Deals.svelte';
</script>

<Seo title="Deal Funnel" noindex />

<!-- The properties a member is working to get. Owned properties live in My Vault (/vault),
     under the member's account. -->
<PageSheet
	title="Deal Funnel"
	intro="Properties you're working to get, from first numbers to closing."
>
	<Deals />
</PageSheet>
