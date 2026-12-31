<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { profilePath } from '#lib/nav.js';
	import FollowButton from './FollowButton.svelte';

	let {
		person = null,
		details = '',
		mine = false,
		loading = false,
		followable = true,
		onfollow,
		action
	} = $props();
</script>

<div class="person-row">
	{#if loading}
		<Skeleton kind="circle" height="3rem" />
	{:else}
		<Avatar src={person.avatarSrc} seed={person.handle} size={48} stock={!person.sample} />
	{/if}
	<div class="person-row__words">
		{#if loading}
			<span class="person-row__name"><Skeleton width="6rem" /></span>
			<span class="person-row__details"><Skeleton width="9rem" /></span>
		{:else}
			<svelte:element
				this={person.sample ? 'span' : 'a'}
				class="person-row__name"
				href={person.sample ? undefined : profilePath(person.handle)}
				>{person.displayName || person.handle}</svelte:element
			>
			<span class="person-row__details">{details}</span>
		{/if}
	</div>
	{#if loading && followable}
		<Skeleton kind="block" width="5rem" height="2.5rem" />
	{:else if action}
		{@render action()}
	{:else if followable && !loading && !mine}
		<FollowButton {person} {onfollow} />
	{/if}
</div>

<style>
	.person-row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.person-row:last-child {
		border-bottom: 0;
	}
	.person-row__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.person-row__name,
	.person-row__details {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.person-row__name {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
		text-decoration: none;
	}
	a.person-row__name:hover {
		text-decoration: underline;
	}
	.person-row__details {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
