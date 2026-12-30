<script>
	import { onDestroy } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import NotificationRow from '#lib/components/NotificationRow/NotificationRow.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { signInHref } from '#lib/auth';
	import { alerts, clearAlerts } from '#lib/forums/alerts.svelte.js';
	import { relativeTime } from '#lib/forums/api.js';
	import { completeReminder, reminders, whenText } from '#lib/vault/reminders.svelte.js';

	let { signedIn = false, sheet = false, onclose = () => {} } = $props();

	const SOON = 3;
	const POSTS = 5;

	const due = $derived(reminders.due);
	const upcoming = $derived(reminders.upcoming.slice(0, SOON));
	const posts = $derived(alerts.posts.slice(0, POSTS));
	const quiet = $derived(!due.length && !upcoming.length && !posts.length);
	const lineOf = (reminder) => [whenText(reminder.at), reminder.place].filter(Boolean).join(' · ');

	onDestroy(() => {
		if (alerts.posts.length && alerts.posts.length <= POSTS) clearAlerts().catch(() => {});
	});
</script>

{#snippet reminderRow(reminder)}
	<NotificationRow
		icon="bell"
		message={reminder.title}
		time={lineOf(reminder)}
		href={reminder.href || '/watchlist'}
		onclick={onclose}
	>
		{#snippet action()}
			<Button
				variant="tint"
				size="compact"
				aria-label="Done: {reminder.title}"
				onclick={() => completeReminder(reminder.id)}>Done</Button
			>
		{/snippet}
	</NotificationRow>
{/snippet}

{#snippet seeAll()}
	{#if signedIn}<a href="/me/notifications" onclick={onclose}>See all</a>{/if}
{/snippet}

<div class="alerts-panel">
	{#if sheet}
		<div class="alerts-panel__sheet-head">
			<SheetHeader title="Notifications" {onclose} />
		</div>
	{:else}
		<header class="alerts-panel__head">
			<h2>Notifications</h2>
			{@render seeAll()}
		</header>
	{/if}
	{#if due.length}
		<section aria-label="Follow up now">
			<h3>Follow up now</h3>
			{#each due as reminder (reminder.id)}{@render reminderRow(reminder)}{/each}
		</section>
	{/if}
	{#if posts.length}
		<section aria-label="Forums">
			<h3>Forums</h3>
			{#each posts as post (post.id)}
				<NotificationRow
					icon="chat"
					message="@{post.actorHandle} {post.text}"
					time={relativeTime(post.createdAt)}
					href={post.href}
					onclick={onclose}
				/>
			{/each}
		</section>
	{/if}
	{#if upcoming.length}
		<section aria-label="Coming up">
			<h3>Coming up</h3>
			{#each upcoming as reminder (reminder.id)}{@render reminderRow(reminder)}{/each}
		</section>
	{/if}
	{#if quiet}
		<p>You’re all caught up. Follow-ups you set on your Watchlist show up here.</p>
	{/if}
	{#if sheet && signedIn}<p>{@render seeAll()}</p>{/if}
	{#if !signedIn}
		<p><a href={signInHref()} onclick={onclose}>Sign in</a> to get your reminders by email too.</p>
	{/if}
</div>

<style>
	.alerts-panel {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4) 0;
		--rt-gutter: var(--rt-space-4);
	}
	.alerts-panel__head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: 0 var(--rt-space-4);
	}
	.alerts-panel__sheet-head {
		padding: 0 var(--rt-space-4);
	}
	.alerts-panel__head h2,
	.alerts-panel h3,
	.alerts-panel p {
		margin: 0;
	}
	.alerts-panel__head h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.alerts-panel h3,
	.alerts-panel p {
		padding: 0 var(--rt-space-4);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.alerts-panel a:not(:global(.rt-notification__main)) {
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
	}
	.alerts-panel section > :global(.rt-notification:last-child) {
		border-bottom: 0;
	}
</style>
