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
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import MembersNear from '#lib/connect/MembersNear.svelte';
	import { findHome } from '#lib/connect/data.js';
	import { setFollow } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import NearMap from '#lib/people/NearMap.svelte';
	import PeopleNav from '#lib/people/PeopleNav.svelte';
	import PersonCard from '#lib/people/PersonCard.svelte';
	import PersonRow from '#lib/people/PersonRow.svelte';
	import PlacePicker from '#lib/people/PlacePicker.svelte';
	import { findCities, findPeople, loadFounder, loadPeople } from '#lib/people/data.js';
	import {
		FOLLOWING,
		FOR_YOU,
		NEAR,
		PROFESSIONS,
		ROWS_PER_CARD,
		inView,
		isNear,
		matchesWords,
		mergePeople,
		mostActive,
		mostFollowed,
		peopleHref,
		suggestAnyone,
		suggestForDeals,
		viewFrom
	} from '#lib/people/people.js';
	import { resolveCity } from '#lib/connect/cities.js';
	import { roleLabel } from '#lib/squad/squad.js';
	import { squad } from '#lib/squad/squad.svelte.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { listDeals } from '#lib/vault/deals.js';
	import { HOUSE_ART, dealHref } from '#lib/vault/watchHomes.js';

	const SEARCH_DELAY_MS = 250;
	const CARDS_AT_FIRST = 12;

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let founder = $state(null);
	let pool = $state([]);
	let found = $state([]);
	let complete = $state(false);
	let status = $state('loading');
	let searching = $state(false);
	let posts = $state([]);
	let deals = $state([]);
	let query = $state('');
	let showAll = $state(false);
	let home = $state(null);
	let homeReady = $state(false);
	let citiesReady = $state(false);
	let latestLoad = 0;

	const view = $derived(
		page.url.searchParams.has('near') ? NEAR : viewFrom(page.url.searchParams.get('show'))
	);
	const city = $derived(resolveCity(page.url.searchParams.get('city')));
	const cityName = $derived(city?.label.split(',')[0] ?? '');
	const words = $derived(query.trim());
	const browsing = $derived(view === FOR_YOU && !words);

	const nearby = $derived(pool.filter((person) => isNear(person, city)));
	const matches = $derived(
		mergePeople(pool, found).filter(
			(person) => inView(person, view) && isNear(person, city) && matchesWords(person, words)
		)
	);
	const shown = $derived(showAll ? matches : matches.slice(0, CARDS_AT_FIRST));
	const counts = $derived(
		status === 'ready' && complete
			? Object.fromEntries(
					[FOLLOWING, ...PROFESSIONS.map(({ id }) => id)].map((id) => [
						id,
						nearby.filter((person) => inView(person, id)).length
					])
				)
			: null
	);
	const followed = $derived(mostFollowed(nearby));
	const active = $derived(mostActive(posts, nearby));
	const forDeals = $derived(
		suggestForDeals({ deals, people: nearby, squad: squad.data, myHandle: me.handle })
	);
	const anyone = $derived(
		forDeals.length ? [] : suggestAnyone({ people: nearby, myHandle: me.handle })
	);
	const listTitle = $derived(
		words
			? 'Results'
			: view === FOLLOWING
				? 'Following'
				: (PROFESSIONS.find(({ id }) => id === view)?.label ?? '')
	);

	const plural = (count, one, many) =>
		`${count.toLocaleString('en-US')} ${count === 1 ? one : many}`;
	const withRole = (person, detail) => [roleLabel(person.role), detail].filter(Boolean).join(' · ');

	async function load() {
		const mine = ++latestLoad;
		status = 'loading';
		try {
			const loaded = await loadPeople();
			if (mine !== latestLoad) return;
			pool = loaded.people;
			complete = loaded.complete;
			posts = loaded.posts;
			status = 'ready';
			const cities = await findCities(loaded.people);
			if (mine !== latestLoad) return;
			pool = withCities(pool, cities);
			citiesReady = true;
		} catch {
			if (mine === latestLoad) status = 'error';
		}
	}

	async function placeMe() {
		home = (await findHome(signedIn)).city;
		homeReady = true;
	}

	function refreshNear() {
		placeMe();
		load();
	}

	const withCities = (people, cities) =>
		people.map((person) => ({ ...person, city: cities.get(person.handle) ?? person.city }));

	$effect(() => {
		if (!ctx.isLoaded) return;
		void signedIn;
		untrack(() => {
			deals = listDeals();
			load();
			placeMe();
			loadFounder().then((loaded) => (founder = loaded));
		});
	});

	$effect(() => {
		void view;
		void words;
		void city;
		showAll = false;
	});

	$effect(() => {
		const request = { view, query: words, myHandle: me.handle };
		if (status !== 'ready' || complete || view === NEAR || (view === FOR_YOU && !words)) {
			found = [];
			searching = false;
			return;
		}
		let current = true;
		searching = true;
		const timer = setTimeout(async () => {
			try {
				const people = await findPeople(request);
				if (current) found = people;
				const known = new Set(untrack(() => pool).map(({ handle }) => handle));
				const cities = await findCities(people.filter(({ handle }) => !known.has(handle)));
				if (current) found = withCities(found, cities);
			} catch {
				if (current) found = [];
			} finally {
				if (current) searching = false;
			}
		}, SEARCH_DELAY_MS);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	});

	const pickPlace = (chosen) =>
		goto(peopleHref({ view, city: chosen?.label }), { replace: true, reset: false });

	async function toggleFollow(person) {
		if (!signedIn) return goto(signInHref(page.url.pathname + page.url.search));
		const mark = (isFollowing) => {
			const change = (p) => (p.handle === person.handle ? { ...p, isFollowing } : p);
			founder = founder && change(founder);
			pool = pool.map(change);
			found = found.map(change);
		};
		const next = !person.isFollowing;
		mark(next);
		try {
			await setFollow(person.handle, next);
		} catch (err) {
			mark(!next);
			notify(err.message, { icon: 'info', record: false });
		}
	}
</script>

<Seo
	title="People"
	description="Find real estate investors, agents, lenders, contractors and property managers. Follow the people you learn from."
	path="/people"
/>

{#snippet leaders(title, note, people, describe, ready)}
	{#if !ready || people.length}
		<Surface as="section" aria-label={title}>
			<h2 class="people__card-title">{title}</h2>
			<p class="people__note">{note}</p>
			{#if !ready}
				<SkeletonGroup label="Loading {title.toLowerCase()}" count={ROWS_PER_CARD}
					><PersonRow loading /></SkeletonGroup
				>
			{:else}
				{#each people as person (person.handle)}
					<PersonRow
						{person}
						details={describe(person)}
						mine={person.handle === me.handle}
						onfollow={toggleFollow}
					/>
				{/each}
			{/if}
		</Surface>
	{/if}
{/snippet}

{#snippet cards(people)}
	<div class="people__cards">
		{#each people as person (person.handle)}
			<PersonCard {person} mine={person.handle === me.handle} onfollow={toggleFollow} />
		{/each}
	</div>
{/snippet}

{#snippet loadingCards()}
	<div class="people__cards">
		<SkeletonGroup label="Loading people" count={3}><PersonCard loading /></SkeletonGroup>
	</div>
{/snippet}

<PageSheet>
	<div class="people">
		<PeopleNav {view} city={city?.label} {counts} {signedIn} />

		<div class="people__main">
			<header class="people__head">
				<h1 class="people__title">
					People
					{#if view !== NEAR}<PlacePicker inTitle {city} onpick={pickPlace} />{/if}
				</h1>
				<p class="people__note">Who runs things, who shows up, and who can help.</p>
			</header>

			{#if view !== NEAR}
				<Input
					kind="search"
					label="Search people"
					placeholder="Name, city or what they do"
					bind:value={query}
				/>
			{/if}

			{#if view === NEAR}
				<MembersNear onjoin={refreshNear} />
			{:else if status === 'error'}
				<EmptyState icon="refresh" title="People didn’t load" note="Try again in a moment.">
					{#snippet action()}<Button onclick={load}>Try again</Button>{/snippet}
				</EmptyState>
			{:else if browsing}
				{#if founder}
					<section class="people__part" aria-label="Meet David">
						<SectionHead title="Meet David" />
						<PersonCard
							person={founder}
							mine={founder.handle === me.handle}
							onfollow={toggleFollow}
						/>
					</section>
				{/if}
				<div class="people__leaders">
					{@render leaders(
						'Most followed',
						'The members others learn from.',
						followed,
						(person) => withRole(person, plural(person.followers, 'follower', 'followers')),
						status === 'ready'
					)}
					{@render leaders(
						'Most active',
						'They post the most.',
						active,
						(person) => withRole(person, plural(person.posts, 'recent post', 'recent posts')),
						status === 'ready'
					)}
				</div>

				{#if status === 'loading' || forDeals.length || anyone.length}
					<section class="people__part" aria-label="Suggested for you">
						<SectionHead title="Suggested for you" />
						{#if status === 'loading'}
							{@render loadingCards()}
						{:else}
							{#each forDeals as group (group.deal.id)}
								<a class="people__deal" href={dealHref(group.deal)}>
									<img src={group.deal.image || HOUSE_ART} alt="" width="48" height="48" />
									<span>
										<span class="people__deal-title">{group.deal.address.split(',')[0]}</span>
										<span class="people__note"
											>{group.city.label.split(',')[0]} · {group.needs}</span
										>
									</span>
								</a>
								{@render cards(group.people)}
							{/each}
							{#if anyone.length}{@render cards(anyone)}{/if}
						{/if}
					</section>
				{:else if !followed.length && !active.length}
					<EmptyState
						icon="people"
						title={cityName ? `No one near ${cityName} yet` : 'No one here yet'}
						note={cityName ? 'Try another city, or look everywhere.' : 'Check back soon.'}
					/>
				{/if}
			{:else}
				<section class="people__part" aria-label={listTitle}>
					<SectionHead title={cityName ? `${listTitle} near ${cityName}` : listTitle} />
					{#if status === 'loading' || (searching && !matches.length)}
						{@render loadingCards()}
					{:else if matches.length}
						{@render cards(shown)}
						{#if shown.length < matches.length}
							<div>
								<Button variant="outline" onclick={() => (showAll = true)}
									>Show all {matches.length}</Button
								>
							</div>
						{/if}
					{:else if view === FOLLOWING && !words && !city}
						<EmptyState
							icon="people"
							title="You’re not following anyone yet"
							note="Follow people you learn from and they show up here."
						/>
					{:else}
						<EmptyState
							icon="people"
							title="No one matches yet"
							note="Try a different search or place."
						/>
					{/if}
				</section>
			{/if}
		</div>

		{#if status !== 'error'}
			<aside class="people__rail" aria-label="People near you">
				<NearMap
					people={pool}
					city={city ?? home}
					myHandle={me.handle}
					loading={!citiesReady || !(city || homeReady)}
					listed={view !== NEAR}
					onpick={pickPlace}
				/>
			</aside>
		{/if}
	</div>
</PageSheet>

<style>
	.people {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
	}
	.people__main,
	.people__part {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.people__main {
		gap: var(--rt-space-5);
	}
	.people__rail {
		min-width: 0;
	}
	.people__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		color: var(--rt-ink);
	}
	.people__note {
		display: block;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.people__leaders,
	.people__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-4);
		align-items: stretch;
	}
	.people__leaders:empty {
		display: none;
	}
	.people__card-title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.people__deal {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.people__deal img {
		flex: none;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}
	.people__deal-title {
		display: block;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	@media (min-width: 768px) {
		.people__leaders,
		.people__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.people {
			grid-template-columns: 15rem minmax(0, 1fr);
			gap: var(--rt-space-6);
		}
		.people__rail {
			grid-column: 2;
		}
	}
	@media (min-width: 1200px) {
		.people {
			grid-template-columns: 15rem minmax(0, 1fr) 18rem;
			align-items: start;
		}
		.people__rail {
			grid-column: 3;
			position: sticky;
			top: calc(var(--rail-top, 0px) + var(--rt-space-4));
		}
	}
	@media (min-width: 1536px) {
		.people__cards {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (max-width: 767px) {
		.people {
			gap: var(--rt-space-4);
			margin-top: calc(-1 * var(--rt-space-5));
		}
	}
</style>
