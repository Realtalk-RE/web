<script>
	import AdCard from '../AdCard/AdCard.svelte';

	let { ad = null, onaction } = $props();
</script>

{#if ad}
	<aside aria-label="Sponsored">
		<AdCard
			sponsor={ad.host}
			title={ad.headline}
			body={ad.body}
			actionLabel={ad.cta}
			{onaction}
		/>
	</aside>
{/if}
