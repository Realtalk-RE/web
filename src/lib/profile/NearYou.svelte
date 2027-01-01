<script>
	import { onMount } from 'svelte';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { resolveCity } from '#lib/connect/cities.js';
	import { saveMyCity } from '#lib/connect/data.js';
	import { searchPeople, setFollow } from '#lib/forums/api.js';
	import { listNewMembers } from '#lib/home/feedSources.js';
	import MessageButton from '#lib/messages/MessageButton.svelte';
	import ProTitle from '#lib/messages/ProTitle.svelte';
	import { profilePath } from '#lib/nav.js';
	import FollowButton from '#lib/people/FollowButton.svelte';
	import { findCities } from '#lib/people/data.js';
	import { NEAR, peopleHref } from '#lib/people/people.js';
	import { placeFor } from '#lib/places/places.js';
	import { roleLabel } from '#lib/squad/squad.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { professionOf } from './about.js';
	import { inCommon, isNewMember, membersNear, peopleToMeet, withRecent } from './near.js';

	let { about, location = '', guess = '', handle = '', row = false, onlocated } = $props();

	const PEOPLE = 50;
	const RECENT = 20;
	const LOOKUPS = 15;
	const SHOWN_IN_ROW = 6;
	const SHOWN_IN_CARD = 3;

	let status = $state('loading');
	let members = $state([]);
	let followed = $state({});
	let cityDraft = $state('');
	let cityError = $state('');
	let saving = $state(false);

	const place = $derived(location || guess);
	const city = $derived(resolveCity(place)?.label.split(',')[0] ?? '');
	const count = $derived(row ? SHOWN_IN_ROW : SHOWN_IN_CARD);
	const found = $derived(peopleToMeet({ members, place, about, handle, count }));
	const title = $derived(found.near || status === 'loading' ? 'Members near you' : 'Meet members');
	const note = $derived.by(() => {
		if (found.near) return `Near ${city}. Follow someone and say hello.`;
		if (!city) return 'Follow someone and say hello.';
		return `No one has listed a city near ${city} yet. Meet these members instead.`;
	});

	async function load() {
		status = 'loading';
		const [people, recent] = await Promise.allSettled([
			searchPeople('', { limit: PEOPLE }),
			listNewMembers(RECENT)
		]);
		if (people.status === 'rejected') {
			status = 'error';
			return;
		}
		const all = withRecent(
			people.value.people.map((person) => ({
				...person,
				city: person.market ? resolveCity(placeFor(person.market)?.place) : null
			})),
			recent.value ?? []
		);
		if (place && membersNear(all, place, handle).length < count) {
			const unplaced = all.filter((member) => !member.location && !member.city).slice(0, LOOKUPS);
			const cities = await findCities(unplaced);
			members = all.map((member) => ({
				...member,
				city: cities.get(member.handle) ?? member.city
			}));
		} else members = all;
		status = 'ready';
	}

	onMount(load);

	const withFollow = (member) => ({ ...member, isFollowing: !!followed[member.handle] });

	async function toggleFollow(member) {
		const next = !followed[member.handle];
		followed[member.handle] = next;
		try {
			await setFollow(member.handle, next);
		} catch (err) {
			followed[member.handle] = !next;
			notify(err.message, { icon: 'info', record: false });
		}
	}

	async function addCity(event) {
		event.preventDefault();
		const mine = resolveCity(cityDraft || guess);
		cityError = mine ? '' : 'Type your city.';
		if (!mine) return;
		saving = true;
		try {
			await saveMyCity(mine);
			onlocated?.(mine.label);
			notify('Members near you can find you now.');
		} catch (err) {
			cityError = err.message;
		} finally {
			saving = false;
		}
	}

	function details(member) {
		const shared = inCommon(member, about);
		return [
			isNewMember(member) && 'New member',
			!professionOf(member.role) && member.role && roleLabel(member.role),
			member.city?.label.split(',')[0],
			shared && `Also into ${shared.toLowerCase()}`
		]
			.filter(Boolean)
			.join(' · ');
	}
</script>

{#snippet person(member)}
	<li class="near-you__person">
		<Avatar src={member.avatarSrc} seed={member.handle} alt="" size={48} />
		<div class="near-you__words">
			<a href={profilePath(member.handle)}>{member.displayName || member.handle}</a>
			<ProTitle profession={member.role} />
			<span class="near-you__details">{details(member)}</span>
		</div>
		<div class="near-you__actions">
			<FollowButton person={withFollow(member)} onfollow={toggleFollow} />
			<MessageButton person={member} hello={isNewMember(member)} />
		</div>
	</li>
{/snippet}

{#snippet body()}
	{#if status === 'loading'}
		<p class="near-you__note"><Skeleton width="80%" /></p>
		<SkeletonGroup label="Loading members near you">
			<ul class="near-you__people" class:near-you__people--row={row}>
				{#each { length: SHOWN_IN_CARD }, i (i)}
					<li class="near-you__person">
						<Skeleton kind="circle" height="3rem" />
						<div class="near-you__words">
							<Skeleton width="7rem" />
							<span class="near-you__details"><Skeleton width="9rem" /></span>
						</div>
						<div class="near-you__actions">
							<Skeleton kind="block" width="4.5rem" height="2.5rem" />
						</div>
					</li>
				{/each}
			</ul>
		</SkeletonGroup>
	{:else if status === 'error'}
		<div class="near-you__retry">
			<p>Members didn’t load.</p>
			<Button variant="outline" size="compact" onclick={load}>Try again</Button>
		</div>
	{:else if found.people.length}
		<p class="near-you__note">{note}</p>
		<ul class="near-you__people" class:near-you__people--row={row} class:rt-bleed={row}>
			{#each found.people as member (member.handle)}{@render person(member)}{/each}
		</ul>
	{:else}
		<p class="near-you__note">You’re following everyone we found. New members show up here.</p>
	{/if}
	{#if !location}
		<form class="near-you__city" onsubmit={addCity}>
			<p>Add your city so members near you can find you. It shows on your public profile.</p>
			<Field
				label="Your city"
				inputmode="text"
				placeholder={resolveCity(guess)?.label ?? ''}
				error={cityError}
				bind:value={cityDraft}
			/>
			<Button variant="tint" size="compact" type="submit" disabled={saving}
				>{saving ? 'Saving…' : 'Add my city'}</Button
			>
		</form>
	{/if}
{/snippet}

{#if row}
	<section class="near-you near-you--row" aria-label={title}>
		<SectionHead {title}>
			{#snippet action()}
				<Button variant="outline" size="small" href={peopleHref({ view: NEAR })}>See all</Button>
			{/snippet}
		</SectionHead>
		{@render body()}
	</section>
{:else}
	<RailCard {title} href={peopleHref({ view: NEAR })}>
		<div class="near-you">{@render body()}</div>
	</RailCard>
{/if}

<style>
	.near-you {
		padding: 0 var(--rt-space-3) var(--rt-space-3);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.near-you--row {
		--rt-bleed: var(--rt-gutter);
		padding: 0;
	}
	.near-you p {
		margin: 0;
	}
	.near-you__note,
	.near-you__details,
	.near-you__city p {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.near-you__people {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.near-you__person {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--rt-space-2) var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.near-you__person:last-child {
		border-bottom: 0;
	}
	.near-you__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.near-you__words a {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.near-you__words a:hover {
		text-decoration: underline;
	}
	.near-you__actions {
		grid-column: 2;
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.near-you__people--row {
		display: flex;
		gap: var(--rt-space-3);
		margin-inline: calc(-1 * var(--rt-bleed));
		padding: var(--rt-space-3) var(--rt-bleed);
		scroll-padding-inline: var(--rt-bleed);
		overflow-x: auto;
		scroll-snap-type: x proximity;
	}
	.near-you__people--row .near-you__person {
		flex: 0 0 17rem;
		align-content: space-between;
		box-sizing: border-box;
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		scroll-snap-align: start;
	}
	.near-you__retry {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.near-you__city {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-3);
		border-top: 1px solid var(--rt-line);
	}
	.near-you__city :global(.rt-field) {
		width: 100%;
	}
</style>
