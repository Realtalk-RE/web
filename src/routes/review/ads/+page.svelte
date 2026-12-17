<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { listPendingAds, reviewAd } from '#lib/ads/data.js';

	const ctx = useClerkContext();

	let ads = $state([]);
	let loading = $state(true);
	let error = $state('');
	let forbidden = $state(false);
	let busy = $state(new Set());

	const hostOf = (value) => {
		try {
			return new URL(value).hostname.replace(/^www\./, '');
		} catch {
			return '';
		}
	};

	async function load() {
		loading = true;
		error = '';
		try {
			ads = await listPendingAds();
		} catch (err) {
			if (err?.status === 403) forbidden = true;
			else error = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (ctx.isLoaded && ctx.auth.userId) load();
	});

	async function decide(ad, decision) {
		busy = new Set(busy).add(ad.id);
		try {
			await reviewAd(ad.id, decision);
			ads = ads.filter((a) => a.id !== ad.id);
		} catch (err) {
			error = err.message;
		} finally {
			const next = new Set(busy);
			next.delete(ad.id);
			busy = next;
		}
	}
</script>

<svelte:head><title>Review ads · RealTalk</title></svelte:head>

<PageSheet
	title="Review ads"
	intro="Approve ads that are honest, match their topic and link to a real https page. Reject the rest."
>
	{#if !ctx.isLoaded || loading}
		<SkeletonGroup label="Loading ads">
			<ul class="review__list">
				{#each { length: 2 }, i (i)}
					<li class="review__item">
						<AdCard loading />
						<p class="review__meta"><Skeleton width="80%" /></p>
						<div class="review__actions">
							<Button variant="secondary">Approve</Button>
							<Button variant="outline">Reject</Button>
						</div>
					</li>
				{/each}
			</ul>
		</SkeletonGroup>
	{:else if forbidden}
		<EmptyState
			fill
			icon="verify"
			title="Reviewers only"
			note="Your account isn’t on the reviewer list."
		/>
	{:else}
		{#if error}<p class="review__error" role="alert">{error}</p>{/if}
		{#if ads.length}
			<ul class="review__list">
				{#each ads as ad (ad.id)}
					<li class="review__item">
						<AdCard
							sponsor={hostOf(ad.url)}
							title={ad.headline}
							body={ad.body}
							actionLabel={ad.cta}
						/>
						<p class="review__meta">Topic: {ad.topic} · {ad.url}</p>
						<div class="review__actions">
							<Button
								variant="secondary"
								disabled={busy.has(ad.id)}
								onclick={() => decide(ad, 'approve')}
							>
								Approve
							</Button>
							<Button
								variant="outline"
								disabled={busy.has(ad.id)}
								onclick={() => decide(ad, 'reject')}
							>
								Reject
							</Button>
						</div>
					</li>
				{/each}
			</ul>
		{:else}
			<EmptyState
				fill
				icon="verify"
				title="Nothing waiting"
				note="New ads show up here when advertisers send them."
			/>
		{/if}
	{/if}
</PageSheet>

<style>
	.review__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
		gap: var(--rt-space-6);
		height: fit-content;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.review__item {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		height: 100%;
	}
	.review__item :global(.rt-ad) {
		flex: 1;
	}
	.review__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		overflow-wrap: anywhere;
	}
	.review__actions {
		display: flex;
		gap: var(--rt-space-4);
	}
	.review__error {
		margin: 0 0 var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
