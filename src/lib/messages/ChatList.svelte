<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { relativeTime } from '#lib/forums/api.js';
	import ProTitle from './ProTitle.svelte';
	import { loadChats, messages } from './messages.svelte.js';
	import { matching, messagesHref, previewOf } from './model.js';

	let { active = '' } = $props();

	const SEARCH_FROM = 6;

	let query = $state('');
	const shown = $derived(matching(messages.chats, query));
</script>

{#if messages.status === 'loading'}
	<SkeletonGroup label="Loading messages" count={4}>
		<span class="chats__row">
			<Skeleton kind="circle" height="3rem" />
			<span class="chats__words">
				<span class="chats__name"><Skeleton width="7rem" /></span>
				<span class="chats__preview"><Skeleton width="80%" /></span>
			</span>
		</span>
	</SkeletonGroup>
{:else if messages.status === 'error'}
	<EmptyState icon="refresh" title="Your messages didn’t load" note="Try again in a moment.">
		{#snippet action()}<Button onclick={loadChats}>Try again</Button>{/snippet}
	</EmptyState>
{:else if !messages.chats.length}
	<EmptyState icon="chat" title="No messages yet" note="Find a member and tap Message.">
		{#snippet action()}<Button href="/people">Find people</Button>{/snippet}
	</EmptyState>
{:else}
	{#if messages.chats.length >= SEARCH_FROM}
		<div class="chats__search">
			<Input kind="search" label="Search messages" placeholder="Name" bind:value={query} />
		</div>
	{/if}
	<ul class="chats">
		{#each shown as chat (chat.person.handle)}
			<li>
				<a
					class="chats__row"
					class:chats__row--unread={chat.unread && !chat.blocked}
					href={messagesHref(chat.person.handle)}
					aria-current={active === chat.person.handle ? 'page' : undefined}
				>
					<Avatar src={chat.person.avatarSrc} seed={chat.person.handle} alt="" size={48} />
					<span class="chats__words">
						<span class="chats__top">
							<span class="chats__name">{chat.person.displayName || chat.person.handle}</span>
							{#if chat.last}<span class="chats__time">{relativeTime(chat.last.createdAt)}</span
								>{/if}
						</span>
						<ProTitle profession={chat.person.profession} />
						<span class="chats__preview">{chat.blocked ? 'Blocked' : previewOf(chat.last)}</span>
					</span>
					{#if chat.unread && !chat.blocked}
						<span class="chats__count" aria-label="{chat.unread} unread">{chat.unread}</span>
					{/if}
				</a>
			</li>
		{:else}
			<li class="chats__none">No one by that name.</li>
		{/each}
	</ul>
{/if}

<style>
	.chats {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chats__search {
		padding: var(--rt-space-3);
	}
	.chats__none {
		padding: var(--rt-space-4);
		color: var(--rt-ink-2);
	}
	.chats__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.chats__row:hover,
	.chats__row[aria-current] {
		background: var(--rt-wash);
	}
	.chats__row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}
	.chats__words {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.chats__top {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.chats__name,
	.chats__preview {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chats__name {
		font-weight: var(--rt-weight-semibold);
	}
	.chats__time,
	.chats__preview {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.chats__row--unread .chats__preview {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.chats__count {
		flex: none;
		min-width: 1.25rem;
		box-sizing: border-box;
		padding: 0 var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-error);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		text-align: center;
	}
</style>
