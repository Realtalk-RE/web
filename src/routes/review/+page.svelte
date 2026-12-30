<script>
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { signInHref } from '#lib/auth';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import Story from '#lib/components/Story/Story.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { listReview, setReviewStatus } from '#lib/articles.js';

	const ctx = useClerkContext();

	const tabs = [
		{ id: 'pending_review', label: 'Waiting' },
		{ id: 'published', label: 'Published' },
		{ id: 'rejected', label: 'Rejected' }
	];

	let tab = $state('pending_review');
	let articles = $state([]);
	let loading = $state(true);
	let error = $state('');
	let forbidden = $state(false);
	let busy = $state(new Set());

	async function load(status) {
		loading = true;
		error = '';
		try {
			articles = await listReview(await getToken(), status);
		} catch (err) {
			if (err?.status === 403) forbidden = true;
			else error = err instanceof Error ? err.message : 'Could not load articles.';
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (ctx.isLoaded && ctx.auth.userId) load(tab);
	});

	async function move(article, status) {
		busy = new Set(busy).add(article.id);
		try {
			await setReviewStatus(await getToken(), article.id, status);
			articles = articles.filter((a) => a.id !== article.id);
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not update this story.';
		} finally {
			const next = new Set(busy);
			next.delete(article.id);
			busy = next;
		}
	}

	const actions = {
		pending_review: [
			{ status: 'published', label: 'Publish', variant: 'secondary' },
			{ status: 'rejected', label: 'Reject', variant: 'outline' }
		],
		published: [{ status: 'pending_review', label: 'Unpublish', variant: 'outline' }],
		rejected: [{ status: 'pending_review', label: 'Back to waiting', variant: 'outline' }]
	};

	const empty = {
		pending_review: 'Nothing waiting. New stories show up here after the worker runs.',
		published: 'Nothing published yet.',
		rejected: 'Nothing rejected.'
	};
</script>

<svelte:head><title>Review stories · RealTalk</title></svelte:head>

<main class="review">
	{#if ctx.isLoaded && !ctx.auth.userId}
		<p class="review__status">Sign in to review stories.</p>
		<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
	{:else if forbidden}
		<p class="review__status">Your account can’t review stories.</p>
	{:else}
		<SectionHead title="Review stories" level={1}>
			{#snippet action()}
				<SegmentedControl
					options={tabs}
					active={tab}
					label="Story status"
					onchange={(id) => (tab = id)}
				/>
			{/snippet}
		</SectionHead>

		{#if error}
			<p class="review__status review__status--error">{error}</p>
		{/if}

		{#if loading}
			<SkeletonGroup label="Loading stories">
				<ul class="review__list">
					{#each { length: 3 }, i (i)}
						<li class="review__item">
							<Story variant="standard" href={null} loading />
							<div class="review__actions">
								{#each actions[tab] as act (act.status)}
									<Button variant={act.variant} size="compact">{act.label}</Button>
								{/each}
							</div>
						</li>
					{/each}
				</ul>
			</SkeletonGroup>
		{:else if !articles.length}
			<p class="review__status">{empty[tab]}</p>
		{:else}
			<ul class="review__list">
				{#each articles as article (article.id)}
					<li class="review__item">
						<Story
							variant="standard"
							href={article.sourcesHref && article.sourcesHref !== '#' ? article.sourcesHref : null}
							headline={article.headline}
							dek={article.dek}
							author={article.outlet}
							time={article.date}
							sentiment={article.sentiment}
							sentimentLabel={article.sentimentLabel}
						/>
						<div class="review__actions">
							{#each actions[tab] as act (act.status)}
								<Button
									variant={act.variant}
									size="compact"
									disabled={busy.has(article.id)}
									onclick={() => move(article, act.status)}
								>
									{act.label}
								</Button>
							{/each}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	{/if}
</main>

<style>
	.review {
		max-width: var(--rt-width-wide);
		margin: 0 auto;
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-7);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.review__status {
		margin: var(--rt-space-5) 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.review__status--error {
		color: var(--rt-error);
	}

	.review__list {
		margin: var(--rt-space-5) 0 0;
		padding: 0;
		list-style: none;
	}
	.review__item {
		padding: var(--rt-space-5) 0;
		border-top: 1px solid var(--rt-line);
	}
	.review__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-4);
		margin-top: var(--rt-space-4);
	}

	@media (max-width: 767px) {
		.review > :global(.rt-section-head) {
			flex-direction: column;
			align-items: stretch;
		}
		.review {
			padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-6);
		}
	}
</style>
