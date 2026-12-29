<script>
	import { goto } from '$app/navigation';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import { recordView, relativeTime } from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import PostAttachments from './PostAttachments.svelte';

	const BACK_SHARE = 1 / 3;

	let { group, index, post, canGoBack = false, onstep, onclose, onlike } = $props();

	let body = $state();
	const liked = $derived(post.myReaction === 'like');
	const name = $derived(group.mine ? 'You' : group.handle);

	$effect(() => {
		if (!post.mock) recordView(post.id);
	});

	$effect(() => {
		post.id;
		if (body) body.scrollTop = 0;
	});

	function tapThrough(event) {
		if (event.target.closest('a, button, [role="button"]')) return;
		if (String(getSelection())) return;
		const box = event.currentTarget.getBoundingClientRect();
		const back = event.clientX - box.left < box.width * BACK_SHARE;
		if (!back) onstep(1);
		else if (canGoBack) onstep(-1);
	}

	function keys(event) {
		if (event.key === 'ArrowRight') onstep(1);
		else if (event.key === 'ArrowLeft' && canGoBack) onstep(-1);
	}
</script>

<svelte:window onkeydown={keys} />

<Sheet open tall label="Story from {name}" {onclose}>
	<div class="story">
		<div class="story__parts" aria-hidden="true">
			{#each group.posts as part, at (part.id)}
				<span class:story__part--on={at <= index}></span>
			{/each}
		</div>
		<header class="story__head">
			<Avatar src={group.avatarSrc} seed={group.handle} alt="" size={40} />
			<span class="story__who">
				{#if post.mock}<b>{name}</b>{:else}<a href={profileHref(group.handle)}>{name}</a>{/if}
				<span class="story__when">
					{[relativeTime(post.createdAt), post.cityLabel].filter(Boolean).join(' · ')}
				</span>
			</span>
			<Button
				variant="ghost"
				shape="circle"
				size="compact"
				aria-label="Close story"
				onclick={onclose}
			>
				<Icon name="x" size={20} />
			</Button>
		</header>
		<div class="story__body" role="presentation" bind:this={body} onclick={tapThrough}>
			{#key post.id}
				<div class="story__content" aria-live="polite">
					<p class="story__text" class:story__text--long={post.body.length > 220}>{post.body}</p>
					{#if post.embed || post.poll}<PostAttachments {post} />{/if}
				</div>
			{/key}
		</div>
		<footer class="story__foot">
			<Button
				variant="outline"
				shape="circle"
				size="compact"
				aria-label="Previous story"
				disabled={!canGoBack}
				onclick={() => onstep(-1)}
			>
				<Icon name="chevron-left" size={20} />
			</Button>
			<span class="story__actions">
				<Button
					variant="outline"
					size="compact"
					aria-pressed={liked}
					aria-label={liked ? 'Unlike' : 'Like'}
					onclick={() => onlike?.(post)}
				>
					<Icon name="heart" size={20} weight={liked ? 'fill' : 'regular'} />{post.likes}
				</Button>
				{#if !post.mock}
					<Button variant="primary" size="compact" onclick={() => goto(`/forums/${post.id}`)}>
						Reply
					</Button>
				{/if}
			</span>
			<Button
				variant="outline"
				shape="circle"
				size="compact"
				aria-label="Next story"
				onclick={() => onstep(1)}
			>
				<Icon name="chevron-right" size={20} />
			</Button>
		</footer>
	</div>
</Sheet>

<style>
	.story {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		box-sizing: border-box;
		height: min(44rem, 85dvh);
		padding: var(--rt-space-4);
	}
	.story__parts {
		display: flex;
		gap: var(--rt-space-1);
	}
	.story__parts span {
		flex: 1;
		height: var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.story__parts .story__part--on {
		background: var(--rt-cta);
	}
	.story__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.story__who {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.story__who a,
	.story__who b {
		overflow: hidden;
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
		text-decoration: none;
		text-overflow: ellipsis;
	}
	.story__when {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.story__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-height: 0;
		overflow-y: auto;
		cursor: pointer;
	}
	.story__content {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
		margin-block: auto;
	}
	.story__text {
		margin: 0;
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
		font-weight: var(--rt-title-weight);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	.story__text--long {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-body-weight);
	}
	.story__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.story__actions {
		display: flex;
		gap: var(--rt-space-2);
	}
</style>
