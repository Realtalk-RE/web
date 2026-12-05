<script>
	import Seo from '#lib/Seo.svelte';
	/** News home — "Today": every topic's stories in one news section. */
	import NewsSection from '#lib/NewsSection.svelte';
	import ForYou from '#lib/home/ForYou.svelte';
</script>

<Seo
	title="Real estate news"
	description="Real estate news, deal calculators, forums and podcasts from David Greene and the Real Talk Real Estate network."
/>

<NewsSection title="Today">
	{#snippet top()}<ForYou />{/snippet}
</NewsSection>
