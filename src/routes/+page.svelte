<script>
	import Seo from '#lib/Seo.svelte';
	import FeedPage from '#lib/home/FeedPage.svelte';
</script>

<Seo
	title="Feed"
	description="Real estate news, deal calculators, forums and podcasts from David Greene and the Real Talk Real Estate network."
/>

<script async src="https://www.googletagmanager.com/gtm.js?id=G-GZN6WQEXPS"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
</script>

<FeedPage />
