<script>
	import { untrack } from 'svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import { findNearMe, getSnapshot, searchPlaces } from '#lib/learn/markets/data.js';
	import { MAX_CITIES } from '#lib/member.js';

	let { ids = $bindable([]) } = $props();

	const SEARCH_DELAY_MS = 250;
	const MIN_QUERY_CHARS = 2;

	let names = $state({});
	let near = $state(null);
	let query = $state('');
	let results = $state([]);
	let searching = $state(false);

	const label = (m) => `${m.name}, ${m.state}`;
	const full = $derived(ids.length >= MAX_CITIES);
	const picked = $derived(ids.map((id) => ({ id, ...(names[id] ?? { name: id, state: '' }) })));
	const offered = $derived(
		[...(near && !ids.includes(near.id) ? [{ ...near, nearby: true }] : []), ...results].filter(
			(m, i, all) => !ids.includes(m.id) && all.findIndex((x) => x.id === m.id) === i
		)
	);

	function remember(list) {
		names = {
			...names,
			...Object.fromEntries(list.map((m) => [m.id, { name: m.name, state: m.state }]))
		};
	}

	function toggle(m) {
		if (ids.includes(m.id)) {
			ids = ids.filter((id) => id !== m.id);
			return;
		}
		if (full) return;
		remember([m]);
		ids = [...ids, m.id];
	}

	$effect(() => {
		const start = untrack(() => [...ids]);
		if (start.length) getSnapshot(start).then((body) => remember(body?.markets ?? []));
		findNearMe().then((found) => {
			if (!found?.market) return;
			near = found.market;
			remember([found.market]);
			if (!ids.length) ids = [found.market.id];
		});
	});

	$effect(() => {
		const q = query.trim();
		if (q.length < MIN_QUERY_CHARS) {
			results = [];
			searching = false;
			return;
		}
		searching = true;
		const timer = setTimeout(async () => {
			const found = (await searchPlaces(q)).filter((r) => r.kind === 'market');
			if (q !== query.trim()) return;
			results = found;
			searching = false;
		}, SEARCH_DELAY_MS);
		return () => clearTimeout(timer);
	});
</script>

<div class="city-picker">
	{#if picked.length}
		<div class="city-picker__cards" role="group" aria-label="Your cities">
			{#each picked as m (m.id)}
				<RadioCard
					icon="map"
					title={m.state ? label(m) : m.name}
					subtitle={near?.id === m.id ? 'Near you · tap to remove' : 'Tap to remove'}
					multiple
					selected
					onselect={() => toggle(m)}
				/>
			{/each}
		</div>
	{/if}

	<Input
		kind="search"
		label="Add a city"
		placeholder="Type a city, like Milwaukee"
		bind:value={query}
		disabled={full}
		error={full ? `That’s ${MAX_CITIES}, the most you can pick. Remove one to add another.` : ''}
	/>

	{#if offered.length}
		<div class="city-picker__cards" role="group" aria-label="Cities to add">
			{#each offered as m (m.id)}
				<RadioCard
					icon="map"
					title={label(m)}
					subtitle={m.nearby ? 'Near you' : ''}
					multiple
					selected={false}
					onselect={() => toggle(m)}
				/>
			{/each}
		</div>
	{:else if query.trim().length >= MIN_QUERY_CHARS && !searching}
		<p class="city-picker__note">No match yet. Try the nearest big city.</p>
	{/if}
</div>

<style>
	.city-picker {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.city-picker__cards {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.city-picker__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
