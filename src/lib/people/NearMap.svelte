<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { resolveCity } from '#lib/connect/cities.js';
	import { profilePath } from '#lib/nav.js';
	import { roleLabel } from '#lib/squad/squad.js';
	import PersonRow from './PersonRow.svelte';
	import PlacePicker from './PlacePicker.svelte';
	import { NEAR_ROWS, nearCamera, nearPins, peopleNear, withSamples } from './near.js';
	import { NEAR, peopleHref } from './people.js';

	let {
		people = [],
		city: place = null,
		myHandle = '',
		loading = false,
		listed = true,
		onpick
	} = $props();

	let map = $state();

	const city = $derived(place && resolveCity(place.label));
	const cityName = $derived(city?.label.split(',')[0] ?? '');
	const members = $derived(peopleNear(people, city, myHandle));
	const shown = $derived(withSamples(members, city));
	const hasSamples = $derived(shown.length > members.length);
	const pins = $derived(city?.center ? nearPins(shown, city) : []);
	const camera = $derived(city?.center ? nearCamera(shown, city) : null);

	const nameOf = (person) => person.displayName || person.handle;
	const about = (person) =>
		[person.sample ? 'Sample' : '', roleLabel(person.role), person.city.label.split(',')[0]]
			.filter(Boolean)
			.join(' · ');

	$effect(() => {
		if (camera) map?.jump(camera);
	});
</script>

<RailCard
	title={cityName ? `Near ${cityName}` : 'Near you'}
	href={city && listed ? peopleHref({ view: NEAR, city: city.label }) : ''}
>
	<div class="near-map">
		{#if loading}
			<div class="near-map__map"><Skeleton kind="block" height="100%" /></div>
			{#if listed}
				<SkeletonGroup label="Loading people near you" count={NEAR_ROWS}
					><PersonRow loading followable={false} /></SkeletonGroup
				>
			{/if}
		{:else if city}
			{#if camera}
				<div class="near-map__map">
					<ImmersiveMap
						bind:this={map}
						{camera}
						markers={pins}
						globe={false}
						terrain={false}
						buildings={false}
						interactive={false}
						label="People near {cityName}"
					>
						{#snippet marker({ person })}
							{#if person.sample}
								<span
									class="near-map__pin"
									role="img"
									aria-label="{nameOf(person)}, sample profile"
								>
									<Avatar seed={person.handle} size={32} stock={false} />
								</span>
							{:else}
								<a
									class="near-map__pin"
									href={profilePath(person.handle)}
									aria-label="{nameOf(person)}, {about(person)}"
								>
									<Avatar src={person.avatarSrc} seed={person.handle} size={32} />
								</a>
							{/if}
						{/snippet}
					</ImmersiveMap>
				</div>
			{/if}
			{#if listed}
				<div class="near-map__rows">
					{#each shown.slice(0, NEAR_ROWS) as person (person.handle)}
						<PersonRow {person} details={about(person)} followable={false} />
					{/each}
				</div>
			{/if}
			<p class="near-map__note">
				Pins show a member’s city, never their address.{hasSamples
					? ' Sample profiles fill in until more members join near you.'
					: ''}
			</p>
		{:else}
			<p class="near-map__note">Pick your city to see who’s near you.</p>
		{/if}
		{#if !loading}
			<div class="near-map__place"><PlacePicker {city} {onpick} /></div>
		{/if}
	</div>
</RailCard>

<style>
	.near-map {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding-bottom: var(--rt-space-3);
	}
	.near-map__map {
		height: 16rem;
		margin: 0 var(--rt-space-3);
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.near-map__pin {
		position: absolute;
		display: flex;
		border: 2px solid var(--rt-paper);
		border-radius: var(--rt-radius-pill);
		box-shadow: var(--rt-shadow-lift);
		translate: -50% -50%;
	}
	.near-map__pin:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.near-map__note {
		margin: 0;
		padding: 0 var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.near-map__rows,
	.near-map__place {
		padding: 0 var(--rt-space-3);
	}
</style>
