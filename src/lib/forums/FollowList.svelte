<script>
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { listFollowers, listFollowing, setFollow } from './api.js';
	import { me } from './me.svelte.js';

	let {
		open = $bindable(false),
		handle,
		kind = 'followers',
		signedIn = false,
		onchange
	} = $props();

	let people = $state([]);
	let hasMore = $state(false);
	let status = $state('idle');

	const title = $derived(kind === 'followers' ? 'Followers' : 'Following');
	const load = $derived(kind === 'followers' ? listFollowers : listFollowing);

	async function fetchPage(offset) {
		status = 'loading';
		try {
			const page = await load(handle, { offset });
			people = offset ? [...people, ...page.people] : page.people;
			hasMore = page.hasMore;
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	$effect(() => {
		if (!open) return;
		people = [];
		fetchPage(0);
	});

	async function toggle(person) {
		const next = !person.isFollowing;
		people = people.map((p) => (p.handle === person.handle ? { ...p, isFollowing: next } : p));
		try {
			await setFollow(person.handle, next);
			onchange?.();
		} catch {
			people = people.map((p) => (p.handle === person.handle ? { ...p, isFollowing: !next } : p));
		}
	}
</script>

<Sheet bind:open placement="center" label={title}>
	<div class="follow-list">
		<SheetHeader {title} onclose={() => (open = false)} />
		{#if status === 'error'}
			<EmptyState icon="refresh" title="This list didn’t load" note="Try again in a moment.">
				{#snippet action()}
					<Button onclick={() => fetchPage(0)}>Try again</Button>
				{/snippet}
			</EmptyState>
		{:else if status === 'ready' && !people.length}
			<EmptyState
				icon="people"
				title={kind === 'followers' ? 'No followers yet' : 'Not following anyone yet'}
			/>
		{:else}
			<div class="follow-list__rows">
				{#each people as person (person.handle)}
					<FollowRow
						name={person.displayName || person.handle}
						handle="@{person.handle}"
						bio={person.bio}
						avatarSrc={person.avatarSrc}
						href="/profile/{encodeURIComponent(person.handle)}"
						following={person.isFollowing}
						followable={signedIn && person.handle !== me.handle}
						onfollow={() => toggle(person)}
					/>
				{/each}
			</div>
			{#if hasMore}
				<Button
					variant="ghost"
					onclick={() => fetchPage(people.length)}
					disabled={status === 'loading'}>Show more</Button
				>
			{/if}
		{/if}
	</div>
</Sheet>

<style>
	.follow-list {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.follow-list__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
</style>
