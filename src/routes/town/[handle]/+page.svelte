<script>
	import { page } from '$app/state';
	import PageSheet from '#lib/PageSheet.svelte';
	import TownView from '#lib/portfolio/TownView.svelte';

	const handle = $derived(page.params.handle);
</script>

<svelte:head>
	<title>@{handle}’s town · RealTalk</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<PageSheet title="@{handle}’s town" intro="The homes @{handle} chose to share." ruled={false}>
	<TownView {handle} />
</PageSheet>
