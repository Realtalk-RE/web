<script>
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { clearAlerts } from '#lib/forums/alerts.svelte.js';
	import * as forum from '#lib/forums/api.js';
	import { MESSAGING, messages } from '#lib/messages/messages.svelte.js';
	import ReminderList from '#lib/vault/ReminderList.svelte';

	let { card = false } = $props();

	const REMINDERS = 3;
	const POSTS = 5;

	let status = $state('loading');
	let items = $state([]);

	const shown = $derived(items.slice(0, POSTS));

	onMount(async () => {
		try {
			items = await forum.listNotifications({ limit: 30 });
			status = 'ready';
			const unread = items.filter((item) => !item.read).length;
			if (unread && unread <= POSTS) clearAlerts().catch(() => {});
		} catch {
			status = 'error';
		}
	});
</script>

{#snippet body()}
	<ReminderList id="reminders" limit={REMINDERS} hideWhenEmpty={false} />
	{#if MESSAGING}
		<ListRow
			title="Messages"
			sub={messages.unread ? `${messages.unread} unread` : 'Chat with other members'}
			href="/messages"
			divider={false}
		>
			{#snippet leading()}<Icon name="chat" size={20} />{/snippet}
			{#snippet trailing()}<Icon name="chevron-right" size={16} />{/snippet}
		</ListRow>
	{/if}
	{#if status === 'loading'}
		<ListRow loading divider={false} />
	{:else if shown.length}
		<div>
			{#each shown as item, i (item.id)}
				<ListRow
					compact
					title={item.actorHandle ? `@${item.actorHandle}` : 'RealTalk'}
					sub={item.text}
					amountSub={forum.relativeTime(item.createdAt)}
					href={item.href}
					divider={i < shown.length - 1}
				/>
			{/each}
		</div>
	{:else}
		<p class="updates__empty">
			{status === 'error'
				? 'Notifications from other members didn’t load. Try again in a moment.'
				: 'Nothing new from other members.'}
		</p>
	{/if}
{/snippet}

<div class="updates-anchor" id="notifications">
	{#if card}
		<RailCard title="Notifications" href="/me/notifications"
			><div class="updates updates--card">{@render body()}</div></RailCard
		>
	{:else}
		<section class="updates" aria-label="Notifications">
			<SectionHead title="Notifications" href="/me/notifications" />
			{@render body()}
		</section>
	{/if}
</div>

<style>
	.updates-anchor {
		scroll-margin-top: calc(var(--header-bottom, 0px) + var(--rt-space-4));
	}
	.updates--card {
		padding: 0 var(--rt-space-3) var(--rt-space-3);
	}
	.updates {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.updates__empty {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
