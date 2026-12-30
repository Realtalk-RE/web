<script>
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { toKey } from '#lib/components/Calendar/dates.js';
	import DotMap from '#lib/components/DotMap/DotMap.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import EventCalendar from '#lib/components/EventCalendar/EventCalendar.svelte';
	import EventCard from '#lib/components/EventCard/EventCard.svelte';
	import EventDay from '#lib/components/EventCard/EventDay.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EventDetail from '#lib/connect/EventDetail.svelte';
	import MeetupForm from '#lib/connect/MeetupForm.svelte';
	import { resolveCity } from '#lib/connect/cities.js';
	import { cityFromBrowser, guessCity, loadMeetups, setGoing } from '#lib/connect/data.js';
	import {
		PERIODS,
		attendanceLabel,
		calendarMarks,
		cityName,
		cityPhoto,
		countByRegion,
		dayParts,
		eventFilters,
		eventsIn,
		findEvents,
		groupByDay,
		isGoing,
		mapPoints
	} from '#lib/connect/events.js';
	import { kindOf, timeLabel } from '#lib/connect/meetups.js';
	import { getProfile } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	const VIEWS = [
		{ id: 'cards', label: 'Cards', icon: 'rows' },
		{ id: 'list', label: 'List', icon: 'menu' }
	];

	const ctx = useClerkContext();
	const viewport = viewportVariant(768);
	const signedIn = $derived(!!ctx.auth?.userId);

	let events = $state([]);
	let status = $state('loading');
	let home = $state(null);
	let locating = $state(false);
	let view = $state('cards');
	let period = $state('upcoming');
	let filter = $state(untrack(() => startingFilter(page.url)));
	let words = $state('');
	let searching = $state(false);
	let day = $state('');
	let monthShown = $state('');
	let today = $state(new Date().toISOString().slice(0, 10));
	let openId = $state('');
	let saving = $state(false);
	let starting = $state(false);

	const searched = $derived(resolveCity(page.url.searchParams.get('city')));
	const city = $derived(searched ?? home);
	const nearLabel = $derived(searched ? `Near ${searched.label.split(',')[0]}` : 'Near you');
	const listed = $derived(eventsIn(period, events));
	const filters = $derived(
		eventFilters(listed, { city, nearLabel }).filter(
			({ id, count }) => count || id === 'near' || id === filter
		)
	);
	const found = $derived(findEvents(listed, { filter, city, words, day }));
	const days = $derived(groupByDay(found));
	const regions = $derived(countByRegion(listed));
	const opened = $derived(events.find((event) => event.id === openId) ?? null);
	const month = $derived(monthShown || (listed[0]?.date ?? today).slice(0, 7));
	const compact = $derived(view === 'list' && viewport.variant === 'desktop');
	const narrowed = $derived(!!(filter || words.trim() || day));

	function startingFilter(url) {
		return url.searchParams.get('show') === 'near' || url.searchParams.get('city') ? 'near' : '';
	}

	onMount(() => {
		today = toKey(new Date());
	});

	$effect(() => {
		const wanted = startingFilter(page.url);
		if (wanted) filter = wanted;
	});

	async function fetchEvents() {
		status = 'loading';
		try {
			events = await loadMeetups();
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	async function findHome(known) {
		const profile = known ? await getProfile().catch(() => null) : null;
		home = resolveCity(profile?.location) ?? (await guessCity().catch(() => null)) ?? home;
	}

	$effect(() => {
		if (!ctx.isLoaded) return;
		const known = signedIn;
		untrack(() => {
			findHome(known);
			fetchEvents();
		});
	});

	async function locate() {
		locating = true;
		try {
			home = await cityFromBrowser();
			if (!home)
				notify('We don’t cover a city near you yet. Search for one instead.', { icon: 'pin' });
		} catch {
			notify('We couldn’t find you. Search for your city instead.', { icon: 'pin', record: false });
		} finally {
			locating = false;
		}
	}

	async function pickFilter(id) {
		if (id === 'near' && !city) await locate();
		if (id === 'near' && !city) return;
		filter = filter === id ? '' : id;
	}

	function pickPeriod(id) {
		period = id;
		day = monthShown = '';
	}

	function toggleSearch() {
		searching = !searching;
		if (!searching) words = '';
	}

	function showAll() {
		filter = words = day = '';
	}

	function openEvent(click, event) {
		if (click.metaKey || click.ctrlKey || click.shiftKey) return;
		click.preventDefault();
		openId = event.id;
	}

	async function toggleGoing() {
		if (!signedIn) {
			openId = '';
			return goto(signInHref());
		}
		saving = true;
		try {
			const fresh = await setGoing(opened, !opened.amInterested);
			if (fresh) events = events.map((event) => (event.id === fresh.id ? fresh : event));
		} catch (err) {
			notify(err.message, { icon: 'info', record: false });
		} finally {
			saving = false;
		}
	}

	function start() {
		if (!signedIn) return goto(signInHref());
		starting = true;
	}

	function started(event) {
		if (!event) return fetchEvents();
		events = [...events, event];
		showAll();
		pickPeriod('upcoming');
		monthShown = event.date.slice(0, 7);
		notify('Your event is posted.', { href: `/forums/${event.id}` });
	}

	const statusOf = (event) => {
		if (event.mine) return 'Hosting';
		if (!isGoing(event)) return '';
		return period === 'past' ? 'Signed up' : 'Going';
	};
	const peopleKnown = (event) =>
		event.amInterested ? [{ src: me.avatarUrl, seed: me.handle, alt: '' }] : [];
</script>

<Seo
	title="Events"
	description="Meetups, property tours and coffee with real estate investors near you. Find one or start your own."
	path="/events"
/>

{#snippet startButton()}
	<Button onclick={start}><Icon name="plus" size={20} /> Start a meetup</Button>
{/snippet}

<PageSheet>
	<div class="events">
		<div class="events__top">
			<SectionHead title="Events" level={1} size="display">
				{#snippet action()}
					<div class="events__tools">
						<div class="events__view">
							<SegmentedControl
								label="View"
								fit
								options={VIEWS}
								active={view}
								onchange={(id) => (view = id)}
							/>
							<Button
								variant="tertiary"
								shape="circle"
								aria-label={searching ? 'Close search' : 'Search events'}
								aria-expanded={searching}
								onclick={toggleSearch}
							>
								<Icon name={searching ? 'x' : 'search'} size={20} />
							</Button>
						</div>
						<div class="events__start-top">{@render startButton()}</div>
					</div>
				{/snippet}
			</SectionHead>
			{#if searching}
				<Input
					kind="search"
					label="Search events"
					placeholder="Search by name, city or host"
					bind:value={words}
				/>
			{/if}
			<div class="events__filters rt-bleed" role="group" aria-label="Filter events">
				{#each filters as option (option.id)}
					<Button
						variant={filter === option.id ? 'secondary' : 'outline'}
						size="compact"
						aria-pressed={filter === option.id}
						disabled={option.id === 'near' && locating}
						onclick={() => pickFilter(option.id)}
					>
						{option.id === 'near' && locating ? 'Finding you…' : option.label}
						{#if option.count}<span class="events__count">{option.count}</span>{/if}
					</Button>
				{/each}
			</div>
			<div class="events__period">
				<SegmentedControl label="When" options={PERIODS} active={period} onchange={pickPeriod} />
			</div>
		</div>

		<div class="events__list">
			{#if status === 'loading'}
				<SkeletonGroup label="Loading events" count={3}>
					<EventDay loading><EventCard loading {compact} /></EventDay>
				</SkeletonGroup>
			{:else if status === 'error'}
				<EmptyState icon="refresh" title="Events didn’t load" note="Try again in a moment.">
					{#snippet action()}<Button onclick={fetchEvents}>Try again</Button>{/snippet}
				</EmptyState>
			{:else if !days.length && narrowed && listed.length}
				<EmptyState icon="calendar" title="No events match" note="Try another filter or day.">
					{#snippet action()}<Button variant="outline" onclick={showAll}>Show all events</Button
						>{/snippet}
				</EmptyState>
			{:else if !days.length && period === 'past'}
				<EmptyState icon="calendar" title="No past events yet" />
			{:else if !days.length}
				<EmptyState
					icon="calendar"
					title="No events yet"
					note="Pick a coffee shop and a time. Members near you will see it here."
				/>
			{:else}
				{#each days as group (group.date)}
					<EventDay {...dayParts(group.date)}>
						{#each group.events as event (event.id)}
							<EventCard
								title={event.title}
								time={timeLabel(event.time)}
								host={event.mine ? 'you' : `@${event.host}`}
								hostAvatar={event.hostAvatar}
								hostSeed={event.host}
								place={cityName(event.city)}
								status={statusOf(event)}
								people={peopleKnown(event)}
								attendance={attendanceLabel(event, period)}
								image={cityPhoto(event.city)?.src}
								icon={kindOf(event.kind).icon}
								href="/forums/{event.id}"
								{compact}
								onclick={(click) => openEvent(click, event)}
							/>
						{/each}
					</EventDay>
				{/each}
			{/if}
		</div>

		<div class="events__start">{@render startButton()}</div>

		<div class="events__side">
			<EventCalendar
				{month}
				{today}
				events={calendarMarks(listed)}
				selected={day}
				onmonth={(next) => (monthShown = next)}
				onpick={(picked) => (day = day === picked ? '' : picked)}
			>
				<div class="events__period-side">
					<SegmentedControl label="When" options={PERIODS} active={period} onchange={pickPeriod} />
				</div>
			</EventCalendar>

			{#if regions.length}
				<section class="events__where" aria-label="Where the events are">
					<SectionHead title="Where the events are" />
					<DotMap points={mapPoints(listed)} label="World map with a dot on each event city" />
					<dl class="events__regions">
						{#each regions as region (region.name)}
							<div>
								<dt>{region.name}</dt>
								<dd>{region.count}</dd>
							</div>
						{/each}
					</dl>
				</section>
			{/if}
		</div>
	</div>
</PageSheet>

<EventDetail event={opened} {saving} onclose={() => (openId = '')} ongoing={toggleGoing} />
<MeetupForm bind:open={starting} {city} onstarted={started} />

<style>
	.events {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
	}
	.events__top {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.events__tools,
	.events__view {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.events__filters {
		display: flex;
		gap: var(--rt-space-2);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.events__filters :global(.rt-button) {
		flex: none;
	}
	.events__count {
		font-weight: var(--rt-weight-regular);
		opacity: 0.7;
	}
	.events__list,
	.events__side,
	.events__where {
		min-width: 0;
	}
	.events__start {
		display: none;
	}
	.events__side {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.events__period-side {
		display: none;
	}
	.events__where {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.events__regions {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.events__regions div {
		display: flex;
		justify-content: space-between;
		padding: var(--rt-space-2) 0;
	}
	.events__regions dd {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 767px) {
		.events__view {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		.events {
			grid-template-columns: minmax(0, 1fr) 21rem;
			grid-template-rows: auto auto 1fr;
			gap: var(--rt-space-4) var(--rt-space-7);
		}
		.events__top {
			grid-area: 1 / 1 / 3 / 2;
			padding-bottom: var(--rt-space-3);
		}
		.events__list {
			grid-area: 3 / 1;
		}
		.events__start-top {
			display: none;
		}
		.events__start {
			display: grid;
			grid-area: 1 / 2;
		}
		.events__side {
			grid-area: 2 / 2 / 4 / 3;
		}
		.events__filters {
			flex-wrap: wrap;
		}
		.events__period {
			display: none;
		}
		.events__period-side {
			display: block;
		}
	}
</style>
