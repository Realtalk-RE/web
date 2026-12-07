<script>
	import { page } from '$app/state';

	/**
	 * Page title, description, canonical link and structured data for search engines and link
	 * previews. The share image is set once in the root layout.
	 */
	let { title, description = '', path = undefined, noindex = false, jsonLd = null } = $props();

	const fullTitle = $derived(title ? `${title} · RealTalk` : 'RealTalk');
	const canonical = $derived(`${page.url.origin}${path ?? page.url.pathname}`);
	const ld = $derived(
		jsonLd
			? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</` +
					'script>'
			: ''
	);
</script>

<svelte:head>
	<title>{fullTitle}</title>
	{#if description}
		<meta name="description" content={description} />
		<meta property="og:description" content={description} />
		<meta name="twitter:description" content={description} />
	{/if}
	<meta property="og:title" content={fullTitle} />
	<meta name="twitter:title" content={fullTitle} />
	<link rel="canonical" href={canonical} />
	{#if noindex}<meta name="robots" content="noindex" />{/if}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{#if ld}{@html ld}{/if}
</svelte:head>
