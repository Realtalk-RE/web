<script>
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { goto, pushState, replaceState } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { dragScroll } from '#lib/dragScroll.js';
	import { myAvatar, myAvatarSeed, setReaction, withReaction } from '#lib/forums/api.js';
	import { signInHref } from '#lib/auth';
	import { notify } from '#lib/toast/toast.svelte.js';
	import StoryViewer from './StoryViewer.svelte';
	import {
		firstUnseen,
		readSeenStories,
		stepStory,
		storyGroups,
		writeSeenStories
	} from './stories.js';

	const CIRCLE = 64;
	const LOADING_CIRCLES = 8;

	let { posts = [], pending = false, only = '', onadd } = $props();

	const clerk = useClerkContext();

	let changed = $state({});
	let seenIds = $state(readSeenStories());
	const seenOnArrival = new Set(untrack(() => seenIds));
	const seen = $derived(new Set(seenIds));

	const groups = $derived(
		storyGroups(only ? posts.filter((post) => post.handle === only) : posts, {
			seen: seenOnArrival
		})
	);
	const place = $derived(page.state.story ?? null);
	const group = $derived(place && groups.find((g) => g.handle === place.handle));
	const story = $derived(group?.posts[place.index] ?? null);

	const isNew = (g) => g.posts.some((post) => !seen.has(post.id));

	$effect(() => {
		const id = story?.id;
		if (!id) return;
		untrack(() => {
			if (seen.has(id)) return;
			seenIds = [...seenIds, id];
			writeSeenStories($state.snapshot(seenIds));
		});
	});

	async function like(post) {
		if (!clerk.auth?.userId) {
			goto(signInHref());
			return;
		}
		const kind = post.myReaction === 'like' ? '' : 'like';
		changed[post.id] = withReaction(post, kind);
		if (post.mock) return;
		try {
			await setReaction(post.id, kind);
		} catch (err) {
			changed[post.id] = post;
			notify(err.message, { record: false });
		}
	}

	function open(g) {
		pushState('', { story: { handle: g.handle, index: firstUnseen(g, seen) } });
	}

	function close() {
		if (page.state.story) history.back();
	}

	function step(by) {
		const next = stepStory(groups, place, by);
		if (next) replaceState('', { story: next });
		else close();
	}
</script>

{#if onadd || pending || groups.length}
	<section class="stories" aria-label={only ? `Story from ${only}` : 'Stories from members'}>
		<ul class="stories__row" use:dragScroll>
			{#if onadd}
				<li>
					<Button class="stories__tile" onclick={onadd}>
						<span class="stories__ring stories__ring--add">
							<Avatar
								src={myAvatar(clerk.user)}
								seed={myAvatarSeed(clerk.user)}
								alt=""
								size={CIRCLE}
							/>
							<span class="stories__plus"><Icon name="plus" size={16} weight="bold" /></span>
						</span>
						<span class="stories__name">Add yours</span>
					</Button>
				</li>
			{/if}
			{#if pending}
				<SkeletonGroup label="Loading stories from members" count={LOADING_CIRCLES}>
					<li class="stories__tile">
						<span class="stories__ring"><Skeleton kind="circle" height="{CIRCLE}px" /></span>
						<span class="stories__name"><Skeleton /></span>
					</li>
				</SkeletonGroup>
			{:else}
				{#each groups as g (g.handle)}
					{@const name = g.mine ? 'You' : g.handle}
					<li>
						<Button
							class="stories__tile"
							aria-label="{name}, {isNew(g) ? 'new story' : 'story seen'}"
							onclick={() => open(g)}
						>
							<span class="stories__ring" class:stories__ring--new={isNew(g)}>
								<Avatar src={g.avatarSrc} seed={g.handle} alt="" size={CIRCLE} />
							</span>
							<span class="stories__name">{name}</span>
						</Button>
					</li>
				{/each}
			{/if}
		</ul>
	</section>
{/if}

{#if story}
	<StoryViewer
		{group}
		index={place.index}
		post={changed[story.id] ?? story}
		canGoBack={place.index > 0 || groups[0].handle !== group.handle}
		onstep={step}
		onclose={close}
		onlike={like}
	/>
{/if}

<style>
	.stories {
		min-width: 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.stories__row {
		display: flex;
		gap: var(--rt-space-3);
		margin: 0;
		padding: var(--rt-space-3) var(--rt-gutter);
		list-style: none;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.stories__row::-webkit-scrollbar {
		display: none;
	}
	.stories li {
		flex: none;
	}
	.stories :global(.stories__tile) {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-1);
		width: 5rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		cursor: pointer;
	}
	.stories :global(.stories__tile:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
		border-radius: var(--rt-radius-card);
	}
	.stories__ring {
		position: relative;
		display: flex;
		padding: var(--rt-space-1);
		border: 2px solid var(--rt-line);
		border-radius: 50%;
	}
	.stories__ring--new {
		border-color: var(--rt-cta);
	}
	.stories__ring--add {
		border-color: transparent;
	}
	.stories__plus {
		position: absolute;
		right: 0;
		bottom: 0;
		display: flex;
		padding: var(--rt-space-1);
		border: 2px solid var(--rt-paper);
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.stories__name {
		width: 100%;
		overflow: hidden;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		text-align: center;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	@media (pointer: fine) {
		.stories__row {
			cursor: grab;
		}
		.stories__row:global([data-dragging]) {
			cursor: grabbing;
			user-select: none;
		}
	}
</style>
