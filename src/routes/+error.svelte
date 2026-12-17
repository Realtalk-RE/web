<script>
	import { page } from '$app/state';
	import PageSheet from '#lib/PageSheet.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';

	const missing = $derived(page.status === 404);
	const title = $derived(missing ? 'Page not found' : 'Something went wrong');
	const note = $derived(
		missing
			? 'This page moved or never existed. Try the feed or search from the top of the page.'
			: 'Try again in a moment. If it keeps happening, send us feedback.'
	);
</script>

<svelte:head><title>{title} · RealTalk</title></svelte:head>

<PageSheet {title}>
	<EmptyState icon="search" title={missing ? 'Nothing here' : 'This didn’t load'} {note}>
		{#snippet action()}
			<Button variant="outline" href="/">Go to the feed</Button>
		{/snippet}
	</EmptyState>
</PageSheet>
