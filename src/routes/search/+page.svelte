<script>
	import Seo from '#lib/Seo.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';

	let query = $state('');
</script>

<Seo title="Search" description="Search RealTalk markets, deals, articles and people." />

<SiteSearch open standalone bind:query />
