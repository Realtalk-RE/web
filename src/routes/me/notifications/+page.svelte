<script>
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { MESSAGING, messages } from '#lib/messages/messages.svelte.js';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import ReminderList from '#lib/vault/ReminderList.svelte';
	import { signInHref } from '#lib/auth';
	import * as api from '#lib/forums/api.js';
	import { clearAlerts } from '#lib/forums/alerts.svelte.js';

	const ctx = useClerkContext();
	let items = $state([]);
	let loading = $state(true);
	let error = $state('');

	async function load() {
		loading = true;
		error = '';
		try {
			items = await api.listNotifications();
			if (items.some((n) => !n.read)) clearAlerts().catch(() => {});
		} catch (err) {
			error = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (ctx.isLoaded && ctx.auth.userId) load();
	});
</script>

<svelte:head><title>Notifications · RealTalk</title></svelte:head>

<main class="alerts">
	<h1 class="alerts__title">Notifications</h1>
	{#if !ctx.isLoaded || ctx.auth.userId}
		<div class="alerts__reminders">
			<ReminderList id="reminders" limit={200} hideWhenEmpty={false} />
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
		</div>
		<div class="alerts__head"><SectionHead title="From other members" /></div>
	{/if}
	{#if !ctx.isLoaded || (ctx.auth.userId && loading)}
		<SkeletonGroup label="Loading notifications">
			<ul class="alerts__list">
				{#each { length: 5 }, i (i)}
					<li>
						<span class="alerts__item">
							<Skeleton kind="circle" />
							<span class="alerts__text alerts__text--loading">
								<Skeleton width="70%" />
								<small><Skeleton width="3rem" /></small>
							</span>
						</span>
					</li>
				{/each}
			</ul>
		</SkeletonGroup>
	{:else if !ctx.auth.userId}
		<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
	{:else if error}
		<p class="alerts__note">{error}</p>
		<Button variant="outline" size="compact" onclick={load}>Try again</Button>
	{:else if !items.length}
		<EmptyState
			icon="bell"
			title="Nothing yet"
			note="When someone you follow posts in the forums, it shows up here."
		/>
	{:else}
		<ul class="alerts__list">
			{#each items as n (n.id)}
				<li class:alerts__item--new={!n.read}>
					<a class="alerts__item" href={n.href}>
						<Avatar src={n.actorAvatar} seed={n.actorHandle} alt="" size={40} />
						<span class="alerts__text">
							<b>@{n.actorHandle}</b>
							{n.text}
							<small>{api.relativeTime(n.createdAt)}</small>
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</main>

<style>
	.alerts {
		max-width: var(--rt-width-read);
		margin: 0 auto;
		padding: 2rem var(--rt-space-5) 4rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.alerts__title {
		margin: 0 0 var(--rt-space-5);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.alerts__reminders {
		margin-bottom: var(--rt-space-6);
	}
	.alerts__head {
		margin-bottom: var(--rt-space-3);
	}
	.alerts__note {
		color: var(--rt-ink-2);
	}
	.alerts__list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--rt-line);
	}
	.alerts__list li {
		border-bottom: 1px solid var(--rt-line);
	}
	.alerts__item--new {
		background: var(--rt-wash);
	}
	.alerts__item {
		display: flex;
		gap: 0.75rem;
		align-items: flex-start;
		padding: var(--rt-space-4) 0.5rem;
		color: inherit;
		text-decoration: none;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.alerts__text--loading {
		flex: 1;
	}
	.alerts__text small {
		display: block;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
</style>
