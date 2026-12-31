<script>
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { setFollow } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { withSamples } from '#lib/people/near.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import CitySearch from './CitySearch.svelte';
	import MemberRow from './MemberRow.svelte';
	import { resolveCity, splitByDistance } from './cities.js';
	import { cityFromBrowser, findHome, loadMembers, saveMyCity } from './data.js';

	let { onjoin } = $props();

	const SHOWN_AT_FIRST = 6;

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let home = $state(null);
	let myLocation = $state(null);
	let locating = $state(false);
	let members = $state([]);
	let memberStatus = $state('loading');
	let allMembers = $state(false);
	let cityDraft = $state('');
	let savingCity = $state(false);
	let cityError = $state('');

	const searched = $derived(resolveCity(page.url.searchParams.get('city')));
	const city = $derived(searched?.label === home?.label ? home : (searched ?? home));
	const cityName = $derived(city?.label.split(',')[0] ?? '');
	const people = $derived(splitByDistance(members, city));
	const joined = $derived(!city ? members : people.near.length ? people.near : people.far);
	const samples = $derived(withSamples(people.near, city).filter(({ sample }) => sample));
	const peopleShown = $derived([...joined, ...samples]);
	const rows = $derived(allMembers ? peopleShown : peopleShown.slice(0, SHOWN_AT_FIRST));

	async function fetchMembers() {
		memberStatus = 'loading';
		try {
			members = await loadMembers();
			memberStatus = 'ready';
		} catch {
			memberStatus = 'error';
		}
	}

	async function placeMe(known) {
		const found = await findHome(known);
		myLocation = found.location;
		home = found.city ?? home;
	}

	$effect(() => {
		if (!ctx.isLoaded) return;
		const known = signedIn;
		untrack(() => {
			placeMe(known);
			fetchMembers();
		});
	});

	function show(picked) {
		allMembers = false;
		const query = new URLSearchParams({ near: 'me', city: picked.label });
		goto(`/people?${query}`, { replace: true, reset: false });
	}

	async function useMyLocation() {
		locating = true;
		try {
			const found = await cityFromBrowser();
			if (!found) {
				notify('We don’t cover a city near you yet. Search for one instead.', { icon: 'pin' });
				return;
			}
			home = found;
			show(found);
		} catch {
			notify('We couldn’t find you. Search for your city instead.', {
				icon: 'pin',
				record: false
			});
		} finally {
			locating = false;
		}
	}

	async function toggleFollow(member) {
		if (!signedIn) return goto(signInHref());
		const mark = (on) =>
			(members = members.map((m) => (m.handle === member.handle ? { ...m, isFollowing: on } : m)));
		const next = !member.isFollowing;
		mark(next);
		try {
			await setFollow(member.handle, next);
		} catch (err) {
			mark(!next);
			notify(err.message, { icon: 'info', record: false });
		}
	}

	async function addMyCity(event) {
		event.preventDefault();
		const mine = resolveCity(cityDraft) ?? city;
		if (!mine) {
			cityError = 'Type your city.';
			return;
		}
		cityError = '';
		savingCity = true;
		try {
			await saveMyCity(mine);
			myLocation = mine.label;
			home = mine;
			notify('You’re on the list. Members near you can find you now.');
			onjoin?.();
			await fetchMembers();
		} catch (err) {
			cityError = err.message;
		} finally {
			savingCity = false;
		}
	}
</script>

<section class="members-near" aria-label="Members near you">
	<SectionHead title={cityName ? `Members near ${cityName}` : 'Members'} />
	<CitySearch {locating} onpick={show} onlocate={useMyLocation} />

	{#if memberStatus === 'loading'}
		<SkeletonGroup label="Loading members" count={4}><MemberRow loading /></SkeletonGroup>
	{:else if memberStatus === 'error'}
		<EmptyState icon="refresh" title="Members didn’t load" note="Try again in a moment.">
			{#snippet action()}<Button onclick={fetchMembers}>Try again</Button>{/snippet}
		</EmptyState>
	{:else}
		{#if !joined.length || (city && !people.near.length)}
			<p class="members-near__note">
				No members have listed {cityName || 'a city'}{cityName ? ' or a city near it' : ''} yet.{joined.length
					? ' These are the closest.'
					: ''}
			</p>
		{/if}
		{#if rows.length}
			<div class="members-near__rows">
				{#each rows as member (member.handle)}
					<MemberRow
						{member}
						mine={member.handle === me.handle}
						onfollow={() => toggleFollow(member)}
					/>
				{/each}
			</div>
		{/if}
		{#if rows.length < peopleShown.length}
			<Button variant="outline" onclick={() => (allMembers = true)}
				>Show all {peopleShown.length}</Button
			>
		{/if}
	{/if}

	{#if ctx.isLoaded && !signedIn}
		<div class="members-near__join">
			<p class="members-near__note">Want members near you to find you? Join and add your city.</p>
			<Button variant="tint" href={signInHref('/people?near=me')}>Join free</Button>
		</div>
	{:else if signedIn && myLocation === ''}
		<form class="members-near__join" onsubmit={addMyCity}>
			<p class="members-near__note">
				Add your city so members near you can find you. It shows on your public profile.
			</p>
			<div class="members-near__city">
				<Field
					label="Your city"
					inputmode="text"
					placeholder={city?.label ?? ''}
					error={cityError}
					bind:value={cityDraft}
				/>
				<Button variant="tint" type="submit" disabled={savingCity}
					>{savingCity ? 'Saving…' : 'Add me'}</Button
				>
			</div>
		</form>
	{/if}
</section>

<style>
	.members-near {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.members-near__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0 calc(var(--rt-space-3) * -1);
	}
	.members-near__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.members-near__join {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.members-near__city {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: var(--rt-space-3);
		width: 100%;
	}
</style>
