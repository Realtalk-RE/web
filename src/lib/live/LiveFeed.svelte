<script>
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import LiveIndicator from '#lib/components/LiveIndicator/LiveIndicator.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import { isQuestion, liveLines, snippet } from './live.js';
	import { live } from './live.svelte.js';

	const SHOW = [
		{ id: 'all', label: 'All' },
		{ id: 'questions', label: 'Questions' },
		{ id: 'thoughts', label: 'Thoughts' }
	];
	const LINE_LENGTH = 240;

	let { onsend, onopen } = $props();

	let show = $state('all');
	let text = $state('');
	let busy = $state(false);
	let error = $state('');

	const lines = $derived(liveLines(live.posts, show));

	function openHere(event, post) {
		if (!onopen || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onopen(post);
	}

	async function send(event) {
		event.preventDefault();
		const body = text.trim();
		if (!body || busy) return;
		busy = true;
		error = '';
		try {
			if (await onsend(body)) text = '';
		} catch (err) {
			error = err.message;
		} finally {
			busy = false;
		}
	}
</script>

<section class="live-feed" aria-label="Live feed">
	<header class="live-feed__head">
		<h2>What members are saying</h2>
		<LiveIndicator />
	</header>
	<form class="live-feed__form" onsubmit={send}>
		<div class="live-feed__input">
			<Input label="Share a thought or question" bind:value={text} {error} />
		</div>
		<Button variant="primary" type="submit" disabled={busy || !text.trim()}>
			{busy ? 'Posting…' : 'Post'}
		</Button>
	</form>
	<SegmentedControl
		options={SHOW}
		active={show}
		label="Show in the live feed"
		onchange={(id) => (show = id)}
	/>
	<div class="live-feed__list" role="log" aria-label="Live posts">
		{#if !live.loaded}
			<SkeletonGroup label="Loading the live feed" count={4}>
				<div class="live-feed__loading">
					<Skeleton kind="circle" />
					<span><Skeleton width="7rem" /><Skeleton lines={2} /></span>
				</div>
			</SkeletonGroup>
		{:else}
			{#each lines as post (post.id)}
				<svelte:element
					this={post.mock && !onopen ? 'div' : 'a'}
					class="live-feed__post"
					href={post.mock && !onopen ? undefined : `/forums/${post.id}`}
					aria-label={post.mock && !onopen
						? undefined
						: `${post.mine ? 'You' : post.handle}: ${snippet(post.body, LINE_LENGTH)}`}
					onclick={(event) => openHere(event, post)}
				>
					<ActivityRow
						avatarSrc={post.avatarSrc}
						handle={post.mine ? 'You' : post.handle}
						time={relativeTime(post.createdAt)}
						text={snippet(post.body, LINE_LENGTH)}
						meta={isQuestion(post) ? 'Question' : ''}
					/>
				</svelte:element>
			{:else}
				<p class="live-feed__empty">Nothing yet. Say the first thing.</p>
			{/each}
		{/if}
	</div>
</section>

<style>
	.live-feed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		height: 100%;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.live-feed__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.live-feed__head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.live-feed__list {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
	.live-feed__post {
		display: block;
		color: inherit;
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	.live-feed__post :global(.rt-activity p) {
		margin: 0;
	}
	.live-feed__post:last-child :global(.rt-activity) {
		border-bottom: 0;
	}
	a.live-feed__post:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}
	.live-feed__loading {
		display: flex;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.live-feed__loading span {
		flex: 1;
	}
	.live-feed__empty {
		margin: 0;
		padding: var(--rt-space-4) 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.live-feed__form {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.live-feed__input {
		flex: 1;
		min-width: 0;
	}
	.live-feed :global(.rt-live-indicator__pill) {
		display: inline-flex;
		align-items: center;
	}
</style>
