<script>
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import PageSheet from '#lib/PageSheet.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import MembersNear from '#lib/connect/MembersNear.svelte';
	import { searchPeople, setFollow } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { MARKETS, ROLES, marketLabel, roleLabel } from '#lib/squad/squad.js';

	const ALL_ROLES = 'All roles';
	const ALL_MARKETS = 'All markets';

	const VIEWS = [
		{ id: 'everyone', label: 'Everyone', href: '/people' },
		{ id: 'near', label: 'Near you', href: '/people?near=me' }
	];

	const view = $derived(page.url.searchParams.has('near') ? 'near' : 'everyone');

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let query = $state('');
	let roleChoice = $state(ALL_ROLES);
	let marketChoice = $state(ALL_MARKETS);
	let people = $state([]);
	let hasMore = $state(false);
	let status = $state('loading');

	const role = $derived(ROLES.find((r) => r.label === roleChoice)?.id ?? '');
	const market = $derived(MARKETS.find((m) => m.label === marketChoice)?.id ?? '');
	const describe = (person) =>
		[roleLabel(person.role), marketLabel(person.market)].filter(Boolean).join(' · ');

	async function fetchPage(offset, words, pickedRole, pickedMarket) {
		status = 'loading';
		try {
			const page = await searchPeople(words, {
				role: pickedRole,
				market: pickedMarket,
				offset
			});
			people = offset ? [...people, ...page.people] : page.people;
			hasMore = page.hasMore;
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	$effect(() => {
		if (!ctx.isLoaded || view === 'near') return;
		void signedIn;
		const words = query.trim();
		const pickedRole = role;
		const pickedMarket = market;
		const timer = setTimeout(() => fetchPage(0, words, pickedRole, pickedMarket), 250);
		return () => clearTimeout(timer);
	});

	async function toggle(person) {
		if (!signedIn) return goto(signInHref());
		const next = !person.isFollowing;
		people = people.map((p) => (p.handle === person.handle ? { ...p, isFollowing: next } : p));
		try {
			await setFollow(person.handle, next);
		} catch {
			people = people.map((p) => (p.handle === person.handle ? { ...p, isFollowing: !next } : p));
		}
	}
</script>

<svelte:head><title>People · RealTalk</title></svelte:head>

<PageSheet
	title="People"
	intro="Find agents, lenders, contractors and property managers. Follow the people you learn from."
	ruled={false}
>
	<div class="people">
		<SegmentedControl
			label="Show"
			fit
			options={VIEWS}
			active={view}
			onchange={(id) => goto(VIEWS.find((option) => option.id === id).href, { reset: false })}
		/>
		{#if view === 'near'}
			<MembersNear />
		{:else}
			{@render everyone()}
		{/if}
	</div>
</PageSheet>

{#snippet everyone()}
	<div class="people__filters">
		<Input kind="search" label="Search by name or handle" bind:value={query} />
		<Select
			label="Role"
			options={[ALL_ROLES, ...ROLES.map((r) => r.label)]}
			bind:value={roleChoice}
		/>
		<Select
			label="Market"
			options={[ALL_MARKETS, ...MARKETS.map((m) => m.label)]}
			bind:value={marketChoice}
		/>
	</div>

	{#if status === 'error'}
		<EmptyState icon="refresh" title="This list didn’t load" note="Try again in a moment.">
			{#snippet action()}
				<Button onclick={() => fetchPage(0, query.trim(), role, market)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else if status === 'ready' && !people.length}
		<EmptyState
			icon="people"
			title="No one matches yet"
			note="Try a different role or market, or clear the search."
		/>
	{:else}
		<div class="people__rows">
			{#each people as person (person.handle)}
				<FollowRow
					name={person.displayName || person.handle}
					handle={describe(person) || `@${person.handle}`}
					bio={person.bio}
					avatarSrc={person.avatarSrc}
					href="/profile/{encodeURIComponent(person.handle)}"
					following={person.isFollowing}
					followable={person.handle !== me.handle}
					onfollow={() => toggle(person)}
				/>
			{/each}
		</div>
		{#if hasMore}
			<Button
				variant="outline"
				disabled={status === 'loading'}
				onclick={() => fetchPage(people.length, query.trim(), role, market)}>Show more</Button
			>
		{/if}
	{/if}
{/snippet}

<style>
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.people__filters {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-3);
	}
	.people__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	@media (min-width: 768px) {
		.people__filters {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1fr);
		}
	}
</style>
