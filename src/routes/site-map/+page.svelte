<script>
	import { page } from '$app/state';
	import PageSheet from '#lib/PageSheet.svelte';
	import SiteMap from '#lib/SiteMap.svelte';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import { moreLinks } from '#lib/nav.js';

	const links = $derived(moreLinks({ feedback: BETA ? feedbackHref(page.url.pathname) : null }));
</script>

<svelte:head><title>Site map · RealTalk</title></svelte:head>

<PageSheet title="Site map" intro="Every part of RealTalk, grouped by tab.">
	<SiteMap moreLinks={links} />
</PageSheet>
