<script>
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import CitySearch from '#lib/connect/CitySearch.svelte';
	import MeetupForm from '#lib/connect/MeetupForm.svelte';
	import MeetupRow from '#lib/connect/MeetupRow.svelte';
	import MemberRow from '#lib/connect/MemberRow.svelte';
	import { resolveCity, splitByDistance } from '#lib/connect/cities.js';
	import {
		cityFromBrowser,
		guessCity,
		loadMeetups,
		loadMembers,
		saveMyCity,
		setInterested
	} from '#lib/connect/data.js';
	import { bySoonest } from '#lib/connect/meetups.js';
	import { getProfile, setFollow } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { notify } from '#lib/toast/toast.svelte.js';

	const SHOWN_AT_FIRST = 6;

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let home = $state(null);
	let myLocation = $state(null);
	let locating = $state(false);
	let members = $state([]);
	let memberStatus = $state('loading');
	let meetups = $state([]);
	let meetupStatus = $state('loading');
	let allMembers = $state(false);
	let starting = $state(false);
	let cityDraft = $state('');
	let savingCity = $state(false);
	let cityError = $state('');

	const searched = $derived(resolveCity(page.url.searchParams.get('city')));
	const city = $derived(searched?.label === home?.label ? home : (searched ?? home));
	const cityName = $derived(city?.label.split(',')[0] ?? '');
	const people = $derived(splitByDistance(members, city));
	const events = $derived(splitByDistance(meetups, city));
	const peopleShown = $derived(!city ? members : people.near.length ? people.near : people.far);
	const eventsShown = $derived(
		!city ? meetups : bySoonest(events.near.length ? events.near : events.far)
	);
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

	async function fetchMeetups() {
		meetupStatus = 'loading';
		try {
			meetups = await loadMeetups();
			meetupStatus = 'ready';
		} catch {
			meetupStatus = 'error';
		}
	}

	async function findHome(known) {
		if (known) {
			try {
				myLocation = (await getProfile())?.location ?? '';
			} catch {
				myLocation = null;
			}
		}
		home = resolveCity(myLocation) ?? home ?? (await guessCity());
	}

	$effect(() => {
		if (!ctx.isLoaded) return;
		const known = signedIn;
		untrack(() => {
			findHome(known);
			fetchMembers();
			fetchMeetups();
		});
	});

	function show(picked) {
		allMembers = false;
		const query = new URLSearchParams({ city: picked.label });
		goto(`/connect?${query}`, { replace: true, reset: false });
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

	async function toggleInterested(meetup) {
		if (!signedIn) return goto(signInHref());
		try {
			const fresh = await setInterested(meetup, !meetup.amInterested);
			if (fresh) meetups = meetups.map((m) => (m.id === fresh.id ? fresh : m));
		} catch (err) {
			notify(err.message, { icon: 'info', record: false });
		}
	}

	function start() {
		if (!signedIn) return goto(signInHref());
		starting = true;
	}

	function started(meetup) {
		if (!meetup) return fetchMeetups();
		meetups = [...meetups, meetup];
		notify('Your meetup is posted.', { href: `/forums/${meetup.id}` });
		show(meetup.city);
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
			await fetchMembers();
		} catch (err) {
			cityError = err.message;
		} finally {
			savingCity = false;
		}
	}
</script>

<Seo
	title="Connect"
	description="Meet real estate investors near you. Search members by city, find a meetup or start one."
	path="/connect"
/>

<PageSheet
	title="Connect"
	intro="Meet investors near you. Find a meetup, or start one."
	ruled={false}
>
	<CitySearch {locating} onpick={show} onlocate={useMyLocation} />

	<div class="connect">
		<section class="connect__part" aria-label="Members">
			<SectionHead title={cityName ? `Members near ${cityName}` : 'Members'} />

			{#if memberStatus === 'loading'}
				<SkeletonGroup label="Loading members" count={4}><MemberRow loading /></SkeletonGroup>
			{:else if memberStatus === 'error'}
				<EmptyState icon="refresh" title="Members didn’t load" note="Try again in a moment.">
					{#snippet action()}<Button onclick={fetchMembers}>Try again</Button>{/snippet}
				</EmptyState>
			{:else}
				{#if !rows.length || (city && !people.near.length)}
					<p class="connect__note">
						No members have listed {cityName || 'a city'}{cityName ? ' or a city near it' : ''} yet.{rows.length
							? ' These are the closest.'
							: ''}
					</p>
				{/if}
				{#if rows.length}
					<div class="connect__rows">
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
				<div class="connect__join">
					<p class="connect__note">Want members near you to find you? Join and add your city.</p>
					<Button variant="tint" href={signInHref('/connect')}>Join free</Button>
				</div>
			{:else if signedIn && myLocation === ''}
				<form class="connect__join" onsubmit={addMyCity}>
					<p class="connect__note">
						Add your city so members near you can find you. It shows on your public profile.
					</p>
					<div class="connect__city">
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

		<section class="connect__part" id="meetups" aria-label="Meetups">
			<SectionHead title={cityName ? `Meetups near ${cityName}` : 'Meetups'}>
				{#snippet action()}<Button size="small" onclick={start}>Start a meetup</Button>{/snippet}
			</SectionHead>

			{#if meetupStatus === 'loading'}
				<SkeletonGroup label="Loading meetups" count={2}><MeetupRow loading /></SkeletonGroup>
			{:else if meetupStatus === 'error'}
				<EmptyState icon="refresh" title="Meetups didn’t load" note="Try again in a moment.">
					{#snippet action()}<Button onclick={fetchMeetups}>Try again</Button>{/snippet}
				</EmptyState>
			{:else if !eventsShown.length}
				<EmptyState
					icon="calendar"
					title="No meetups yet"
					note="Pick a coffee shop and a time. Members near you will see it here."
				/>
			{:else}
				{#if city && !events.near.length}
					<p class="connect__note">Nothing near {cityName} yet. These are farther away.</p>
				{/if}
				<div>
					{#each eventsShown as meetup (meetup.id)}
						<MeetupRow {meetup} oninterested={() => toggleInterested(meetup)} />
					{/each}
				</div>
			{/if}
		</section>
	</div>
</PageSheet>

<MeetupForm bind:open={starting} {city} onstarted={started} />

<style>
	.connect {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-6);
	}
	.connect__part {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
		scroll-margin-top: var(--rt-space-8);
	}
	.connect__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0 calc(var(--rt-space-3) * -1);
	}
	.connect__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.connect__join {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.connect__city {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: var(--rt-space-3);
		width: 100%;
	}
	@media (min-width: 1024px) {
		.connect {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--rt-space-7);
		}
	}
</style>
