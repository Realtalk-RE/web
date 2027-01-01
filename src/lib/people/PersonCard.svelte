<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { profilePath } from '#lib/nav.js';
	import { roleLabel } from '#lib/squad/squad.js';
	import MessageButton from '#lib/messages/MessageButton.svelte';
	import FollowButton from './FollowButton.svelte';

	let { person = null, mine = false, loading = false, onfollow } = $props();

	const role = $derived(roleLabel(person?.role));
	const cityName = $derived(person?.city?.label.split(',')[0] ?? '');
</script>

<Surface as="article" fill>
	<div class="person-card">
		<div class="person-card__top">
			{#if loading}
				<Skeleton kind="circle" height="3rem" />
			{:else}
				<Avatar src={person.avatarSrc} seed={person.handle} size={48} />
			{/if}
			<div class="person-card__words">
				{#if loading}
					<span class="person-card__who"><Skeleton width="8rem" /></span>
					<span class="person-card__about"><Skeleton width="6rem" /></span>
				{:else}
					<span class="person-card__who">
						<a class="person-card__name" href={profilePath(person.handle)}
							>{person.displayName || person.handle}</a
						>
						{#if person.displayName}<span class="person-card__soft">@{person.handle}</span>{/if}
					</span>
					{#if role || cityName}
						<span class="person-card__about">
							{#if role}<Tag label={role} />{/if}
							{#if cityName}<span class="person-card__soft">{cityName}</span>{/if}
						</span>
					{/if}
				{/if}
			</div>
		</div>
		{#if loading}
			<p class="person-card__bio"><Skeleton width="90%" /></p>
		{:else if person.bio}
			<p class="person-card__bio">{person.bio}</p>
		{/if}
		<div class="person-card__action">
			{#if loading}
				<Skeleton kind="block" width="5rem" height="2.5rem" />
			{:else if !mine}
				<FollowButton {person} {onfollow} />
				<MessageButton {person} />
			{/if}
		</div>
	</div>
</Surface>

<style>
	.person-card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		height: 100%;
	}
	.person-card__top {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.person-card__words {
		flex: 1;
		min-width: 0;
	}
	.person-card__who {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.person-card__name {
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.person-card__name:hover {
		text-decoration: underline;
	}
	.person-card__about {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.person-card__soft {
		color: var(--rt-ink-2);
	}
	.person-card__bio {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
		overflow-wrap: anywhere;
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.person-card__action {
		display: flex;
		gap: var(--rt-space-2);
		margin-top: auto;
	}
</style>
