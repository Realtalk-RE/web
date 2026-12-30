<script>
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { homeHref } from '#lib/listings/data.js';
	import { wishlist } from '#lib/wishlist/wishlist.svelte.js';

	const ctx = useClerkContext();

	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (ctx.auth?.userId) wishlist.load();
		else wishlist.reset();
	});

	const loading = $derived(
		!ctx.isLoaded || (ctx.auth?.userId && ['idle', 'loading'].includes(wishlist.status))
	);
</script>

<svelte:head><title>Wishlist · RealTalk</title></svelte:head>

<PageSheet title="Wishlist" intro="Homes you saved from the map, newest first.">
	{#if wishlist.error}
		<p class="wish__notice" role="status">{wishlist.error}</p>
	{/if}

	{#if loading}
		<SkeletonGroup label="Loading your wishlist">
			<ul class="wish">
				{#each { length: 3 }, i (i)}
					<li class="wish__cell">
						<Card padding="0">
							<div class="wish__card">
								<span class="wish__photo"><Skeleton kind="block" /></span>
								<div class="wish__body">
									<span class="wish__price"><Skeleton width="7rem" /></span>
									<h2 class="wish__title"><Skeleton width="80%" /></h2>
									<p class="wish__meta"><Skeleton width="60%" /></p>
									<p class="wish__meta"><Skeleton width="50%" /></p>
								</div>
								<div class="wish__actions">
									<Button variant="secondary" size="compact">See the home</Button>
									<Button variant="ghost" size="compact">Remove</Button>
								</div>
							</div>
						</Card>
					</li>
				{/each}
			</ul>
		</SkeletonGroup>
	{:else if !ctx.auth?.userId}
		<EmptyState
			fill
			icon="heart"
			title="Sign in to see your wishlist"
			note="Save homes from the map and they wait for you here."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto('/auth')}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if !wishlist.items.length}
		<EmptyState
			fill
			icon="heart"
			title="No homes saved yet"
			note="Tap the heart on any home on the map to save it here."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto('/map')}>Browse the map</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<ul class="wish">
			{#each wishlist.items as item (item.id)}
				<li class="wish__cell">
					<Card padding="0">
						<div class="wish__card">
							{#if item.image}
								<img
									class="wish__photo"
									src={item.image}
									alt="Photo of {item.title}"
									loading="lazy"
								/>
							{/if}
							<div class="wish__body">
								<span class="wish__price">{money(item.price)}</span>
								<h2 class="wish__title">{item.title}</h2>
								<p class="wish__meta">{item.specs}</p>
								<p class="wish__meta">{item.market} · saved {relativeTime(item.savedAt)}</p>
							</div>
							<div class="wish__actions">
								<Button variant="secondary" size="compact" href={homeHref(item.id)}>
									See the home
								</Button>
								<Button
									variant="ghost"
									size="compact"
									onclick={() => wishlist.set(item.market, item, false)}
								>
									Remove
								</Button>
							</div>
						</div>
					</Card>
				</li>
			{/each}
		</ul>
	{/if}
</PageSheet>

<style>
	.wish {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		gap: var(--rt-space-5);
		margin: 0;
		padding: 0;
		list-style: none;
		height: fit-content;
	}
	.wish__cell {
		display: grid;
	}
	.wish__card {
		display: flex;
		flex-direction: column;
		height: 100%;
	}
	.wish__photo {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		background: var(--rt-wash);
	}
	.wish__body {
		flex: 1;
		padding: var(--rt-space-5) var(--rt-gutter) var(--rt-space-2);
	}
	.wish__price {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.wish__title {
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.wish__meta {
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.wish__actions {
		display: flex;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-5);
	}
	.wish__notice {
		margin: 0 0 var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
