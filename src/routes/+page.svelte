<script>
	import Seo from '#lib/Seo.svelte';
	import FeedPage from '#lib/home/FeedPage.svelte';
	import ForYou from '#lib/home/ForYou.svelte';
</script>

<Seo
	title="Feed"
	description="Real estate news, deal calculators, forums and podcasts from David Greene and the Real Talk Real Estate network."
/>

<FeedPage>
	{#snippet top()}<ForYou />{/snippet}
</FeedPage>
