<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		TOPICS,
		dollars,
		getDashboard,
		createAd,
		setAdStatus,
		startTopUp
	} from '#lib/ads/data.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	const STATUS_LABELS = {
		pending: 'In review',
		active: 'Live',
		paused: 'Paused',
		rejected: 'Not approved'
	};
	const LIMITS = { headline: 60, body: 120, cta: 20 };

	let loaded = $state(false);
	let ads = $state([]);
	let balanceCents = $state(0);
	let topUpAmounts = $state([]);
	let pricePerView = $state(1);
	let notice = $state('');
	let amount = $state(0);
	let topUpBusy = $state(false);
	let saving = $state(false);

	let headline = $state('');
	let body = $state('');
	let cta = $state('Learn more');
	let url = $state('');
	let topic = $state('news');

	const paidReturn = $derived(page.url.searchParams.get('topup') === 'success');
	const amountOptions = $derived(
		topUpAmounts.map((cents) => ({ id: String(cents), label: dollars(cents) }))
	);
	const viewsLeft = $derived(Math.max(0, Math.floor(balanceCents / pricePerView)));
	const previewHost = $derived(hostOf(url));

	function hostOf(value) {
		try {
			return new URL(value).hostname.replace(/^www\./, '');
		} catch {
			return 'example.com';
		}
	}

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 5000);
	}

	async function load() {
		try {
			const dashboard = await getDashboard();
			ads = dashboard.ads;
			balanceCents = dashboard.balanceCents;
			topUpAmounts = dashboard.topUpAmounts;
			pricePerView = dashboard.pricePerView;
			if (!amount) amount = topUpAmounts[1] ?? topUpAmounts[0] ?? 0;
		} catch (err) {
			flash(err.message);
		} finally {
			loaded = true;
		}
	}

	$effect(() => {
		if (ctx.isLoaded && signedIn) load();
	});

	async function addCredit() {
		topUpBusy = true;
		try {
			window.location.href = await startTopUp(amount);
		} catch (err) {
			flash(err.message);
			topUpBusy = false;
		}
	}

	async function submit(event) {
		event.preventDefault();
		saving = true;
		try {
			const created = await createAd({ headline, body, cta, url, topic });
			ads = [created, ...ads];
			headline = '';
			body = '';
			url = '';
			flash('Sent for review. Most ads are checked within a day.');
		} catch (err) {
			flash(err.message);
		} finally {
			saving = false;
		}
	}

	async function toggle(ad) {
		const next = ad.status === 'active' ? 'paused' : 'active';
		try {
			await setAdStatus(ad.id, next);
			ads = ads.map((a) => (a.id === ad.id ? { ...a, status: next } : a));
		} catch (err) {
			flash(err.message);
		}
	}
</script>

<svelte:head><title>Advertise · RealTalk</title></svelte:head>

<PageSheet
	title="Advertise on RealTalk"
	intro="One sponsored card, shown next to stories, listings and forum posts that match your topic. You pay {dollars(
		pricePerView * 1000
	)} per 1,000 views. Clicks are free. We never use member data to pick who sees your ad."
>
	{#if ctx.isLoaded && !signedIn}
		<EmptyState
			fill
			icon="home"
			title="Sign in to advertise"
			note="Add credit, write your ad and send it for review. It takes about five minutes."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto(resolve('/auth'))}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else}
		{#if notice}
			<p class="ads__notice" role="status">{notice}</p>
		{:else if paidReturn}
			<p class="ads__notice" role="status">
				Payment received. Your balance can take a minute to update.
			</p>
		{/if}

		<section class="ads__section" aria-label="Balance">
			<SectionHead title="Balance" />
			<p class="ads__balance">
				{#if loaded}{dollars(balanceCents)}{:else}<Skeleton
						width="6rem"
						label="Loading your balance"
					/>{/if}
			</p>
			<p class="ads__note">
				{#if loaded}{viewsLeft.toLocaleString('en-US')}{:else}<Skeleton width="3rem" />{/if} views left.
				Ads stop when this reaches $0.
			</p>
			{#if !loaded}
				<SkeletonGroup label="Loading amounts">
					<ChoiceList label="Amount to add" loading />
				</SkeletonGroup>
			{:else}
				<ChoiceList
					label="Amount to add"
					options={amountOptions}
					selected={[String(amount)]}
					onpick={(id) => (amount = Number(id))}
				/>
			{/if}
			<div class="ads__actions">
				<Button variant="primary" disabled={topUpBusy || !amount} onclick={addCredit}>
					{amount ? `Add ${dollars(amount)}` : 'Add credit'}
				</Button>
			</div>
		</section>

		<section class="ads__section" aria-label="New ad">
			<SectionHead title="New ad" />
			<div class="ads__compose">
				<form class="ads__form" onsubmit={submit}>
					<Input label="Headline ({headline.length}/{LIMITS.headline})" bind:value={headline} />
					<Input kind="multiline" label="Text ({body.length}/{LIMITS.body})" bind:value={body} />
					<Input label="Button label ({cta.length}/{LIMITS.cta})" bind:value={cta} />
					<Input label="Link (https only)" inputmode="url" bind:value={url} />
					<ChoiceList
						label="Show it next to"
						options={TOPICS}
						selected={[topic]}
						onpick={(id) => (topic = id)}
					/>
					<div class="ads__actions">
						<Button variant="primary" type="submit" disabled={saving || !loaded}
							>Send for review</Button
						>
					</div>
				</form>
				<div class="ads__preview" aria-label="Preview">
					<AdCard
						sponsor={previewHost}
						title={headline || 'Your headline'}
						body={body || 'One line about what you offer.'}
						actionLabel={cta || 'Learn more'}
					/>
				</div>
			</div>
		</section>

		<section class="ads__section" aria-label="Your ads">
			<SectionHead title="Your ads" />
			{#if !loaded}
				<SkeletonGroup label="Loading your ads">
					<ul class="ads__list">
						{#each { length: 2 }, i (i)}
							<li class="ads__row">
								<div class="ads__row-words">
									<span class="ads__row-title"><Skeleton width="12rem" /></span>
									<span class="ads__note"><Skeleton width="18rem" /></span>
								</div>
							</li>
						{/each}
					</ul>
				</SkeletonGroup>
			{:else if ads.length}
				<ul class="ads__list">
					{#each ads as ad (ad.id)}
						<li class="ads__row">
							<div class="ads__row-words">
								<span class="ads__row-title">{ad.headline}</span>
								<span class="ads__note">
									{STATUS_LABELS[ad.status]} · {ad.topic} · {ad.views.toLocaleString('en-US')} views ·
									{ad.clicks.toLocaleString('en-US')} clicks · {ad.spent} spent
								</span>
							</div>
							{#if ad.status === 'active' || ad.status === 'paused'}
								<Button variant="outline" size="compact" onclick={() => toggle(ad)}>
									{ad.status === 'active' ? 'Pause' : 'Resume'}
								</Button>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<EmptyState
					fill
					icon="home"
					title="No ads yet"
					note="Write your first ad above. It goes live once we approve it and you have credit."
				/>
			{/if}
		</section>
	{/if}
</PageSheet>

<style>
	.ads__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5) 0;
		border-top: 1px solid var(--rt-line);
	}
	.ads__notice {
		margin: 0 0 var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.ads__balance {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.ads__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.ads__actions {
		display: flex;
		gap: var(--rt-space-4);
	}
	.ads__compose {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: var(--rt-space-6);
		height: fit-content;
	}
	.ads__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		height: 100%;
	}
	.ads__preview {
		height: 100%;
	}
	.ads__preview :global(.rt-ad) {
		height: 100%;
	}
	.ads__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.ads__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.ads__row-words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.ads__row-title {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
</style>
