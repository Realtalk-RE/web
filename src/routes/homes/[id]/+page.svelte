<script>
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import HomeDetail from '#lib/components/HomeDetail/HomeDetail.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import DealCalc from '#lib/calculators/DealCalc.svelte';
	import { getListing, homeFacts, homeFigures } from '#lib/listings/data.js';
	import { homeSaves } from '#lib/wishlist/homeSaves.svelte.js';

	const saves = homeSaves();

	let home = $state(null);
	let loading = $state(true);

	$effect(() => {
		const id = page.params.id;
		let current = true;
		home = null;
		loading = true;
		getListing(id).then((found) => {
			if (!current) return;
			home = found;
			loading = false;
		});
		return () => (current = false);
	});

	const numbersHref = $derived.by(() => {
		if (!home) return '';
		const params = new URLSearchParams({ price: String(home.price) });
		if (home.rent) params.set('rent', String(home.rent));
		return `/analyze/cash-flow?${params}`;
	});
	const note = $derived.by(() => {
		if (!home) return '';
		const days = home.daysListed;
		return [
			home.postedByName &&
				home.postedByName !== 'Listing agent' &&
				`Listed by ${home.postedByName}`,
			home.postedByMeta !== 'Listing agent' && home.postedByMeta,
			typeof days === 'number' &&
				(days === 0 ? 'Listed today' : `${days} ${days === 1 ? 'day' : 'days'} on the market`)
		]
			.filter(Boolean)
			.join(' · ');
	});
	const site = $derived(home?.listingSite || 'the listing site');
</script>

<svelte:head><title>{home?.title ?? 'Home for sale'} · RealTalk</title></svelte:head>

{#snippet listingLink(label, variant)}
	<Button
		{variant}
		size="large"
		shape="squircle"
		href={home?.listingUrl}
		target="_blank"
		rel="noopener"
		disabled={!home}
	>
		{label}
	</Button>
{/snippet}

{#snippet actions()}
	{#if !home || home.listingUrl}
		{@render listingLink('Book a showing', 'primary')}
		{@render listingLink('Ask an agent', 'outline')}
	{/if}
	<Button variant="outline" size="large" shape="squircle" href={numbersHref} disabled={!home}>
		Run the numbers
	</Button>
	{#if !home || home.listingUrl}
		<hr class="home__rule" />
		{@render listingLink('Is this yours? Claim it', 'outline')}
		{#if home}
			<p class="home__where">Showings, agents and claims open this home on {site}.</p>
		{/if}
	{/if}
{/snippet}

<main class="home">
	{#if loading}
		<SkeletonGroup label="Loading this home"><HomeDetail loading {actions} /></SkeletonGroup>
	{:else if home}
		<HomeDetail
			photos={home.photos}
			location={{ lat: home.lat, lon: home.lon }}
			title={home.title}
			place={[home.city, home.state].filter(Boolean).join(', ')}
			price={home.price}
			originalPrice={home.originalPrice}
			figures={homeFigures(home)}
			facts={homeFacts(home)}
			{note}
			saved={saves.has(home.id)}
			onsave={(saved) => saves.set(home.market, home, saved)}
			{actions}
		>
			<DealCalc property={home} />
		</HomeDetail>
	{:else}
		<EmptyState
			fill
			icon="home"
			title="We can’t find that home"
			note="It may have sold or come off the market."
		>
			{#snippet action()}
				<Button variant="primary" href="/map">See homes on the map</Button>
			{/snippet}
		</EmptyState>
	{/if}
</main>

<style>
	.home {
		box-sizing: border-box;
		width: 100%;
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-7);
	}
	.home__rule {
		width: 100%;
		margin: var(--rt-space-1) 0;
		border: 0;
		border-top: 1px solid var(--rt-line);
	}
	.home__where {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
</style>
