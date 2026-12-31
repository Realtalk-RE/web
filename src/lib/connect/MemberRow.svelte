<script>
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import PersonRow from '#lib/people/PersonRow.svelte';
	import { roleLabel } from '#lib/squad/squad.js';

	let { member = null, mine = false, loading = false, onfollow } = $props();

	const details = $derived(
		member
			? [member.sample ? 'Sample' : '', roleLabel(member.role), member.city.label]
					.filter(Boolean)
					.join(' · ')
			: ''
	);
</script>

{#if loading}
	<div class="member-row">
		<Skeleton kind="circle" height="2.75rem" />
		<span class="member-row__words">
			<span class="member-row__name"><Skeleton width="9rem" /></span>
			<span class="member-row__details"><Skeleton width="6rem" /></span>
		</span>
		<Skeleton kind="block" width="5rem" height="2.25rem" />
	</div>
{:else if member.sample}
	<div class="member-row member-row--sample">
		<PersonRow person={member} {details} followable={false} />
	</div>
{:else}
	<FollowRow
		name={member.displayName || member.handle}
		handle={details}
		bio={member.bio}
		avatarSrc={member.avatarSrc}
		href="/profile/{encodeURIComponent(member.handle)}"
		following={member.isFollowing}
		followable={!mine}
		{onfollow}
	/>
{/if}

<style>
	.member-row {
		display: flex;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2) var(--rt-space-3);
	}
	.member-row--sample {
		display: block;
		padding-block: 0;
	}
	.member-row__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.member-row__name {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.member-row__details {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
