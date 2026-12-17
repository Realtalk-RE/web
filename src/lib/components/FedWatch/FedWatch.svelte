<script>
	import FeedBanner from '../FeedBanner/FeedBanner.svelte';

	let { rate = '', decision, days, calendarHref, learnHref } = $props();

	const away = $derived(days === 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'} away`);
	const stats = $derived([
		...(rate ? [{ label: 'Current Fed rate', value: rate }] : []),
		{ label: 'Next decision', note: decision, value: away }
	]);
</script>

<FeedBanner
	title="Fed Watch"
	{stats}
	action={{ label: 'View Calendar', href: calendarHref, external: true }}
	link={{ label: 'Learn how the Fed works', href: learnHref }}
>
	{#snippet art()}
		<div class="rt-fed-seal" role="img" aria-label="Seal of the Federal Reserve System"></div>
	{/snippet}
</FeedBanner>

<style>
	.rt-fed-seal {
		width: 100%;
		height: 100%;
		background: var(--rt-ink);
		mask: url('./fed-seal.svg') center / contain no-repeat;
	}
</style>
