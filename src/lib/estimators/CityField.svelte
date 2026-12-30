<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import { userPlace } from '#lib/place.svelte.js';
	import { fetchCities } from './places.js';

	let { city = '', note = '', onpick } = $props();

	const TYPING_PAUSE_MS = 150;
	const SHORTEST_SEARCH = 2;

	let field = $state();
	let typed = $state(null);
	let matches = $state.raw([]);
	let searched = $state(false);
	let locationNote = $state('');

	const locating = $derived(userPlace.status === 'asking');
	const message = $derived(
		locationNote ||
			note ||
			(searched && !matches.length ? 'No city by that name. Check the spelling.' : '')
	);

	$effect(() => {
		const text = (typed ?? '').trim();
		searched = false;
		if (text.length < SHORTEST_SEARCH) {
			matches = [];
			return;
		}
		let current = true;
		const timer = setTimeout(async () => {
			const found = await fetchCities(text);
			if (!current) return;
			matches = found;
			searched = true;
			await tick();
			if (current) field?.scrollIntoView({ block: 'nearest' });
		}, TYPING_PAUSE_MS);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	});

	function pick(place) {
		typed = null;
		locationNote = '';
		onpick?.(place);
	}

	function submit(event) {
		event.preventDefault();
		if (matches.length) pick(matches[0]);
	}

	async function locate() {
		locationNote = '';
		const place = await userPlace.request();
		if (userPlace.status === 'found' && place?.city) pick(`${place.city}, ${place.region}`);
		else
			locationNote =
				userPlace.status === 'denied'
					? 'Location is off for this site. Search for the city instead.'
					: 'We couldn’t find where you are. Search for the city instead.';
	}
</script>

<div class="city" bind:this={field}>
	<div class="city__head">
		<span>City</span>
		<Button variant="link" size="small" disabled={locating} onclick={locate}>
			<Icon name="navigation" size={12} />
			{locating ? 'Finding you…' : 'My location'}
		</Button>
	</div>
	<form onsubmit={submit}>
		<Input
			kind="search"
			label="City"
			placeholder="Search for a city"
			bind:value={() => typed ?? city, (text) => (typed = text)}
		/>
	</form>
	{#if matches.length}
		<div role="group" aria-label="Matching cities">
			{#each matches as match, i (match)}
				<ListRow title={match} divider={i < matches.length - 1} onclick={() => pick(match)}>
					{#snippet leading()}<Icon name="pin" size={20} />{/snippet}
				</ListRow>
			{/each}
		</div>
	{/if}
	{#if message}<p class="city__note" role="status">{message}</p>{/if}
</div>

<style>
	.city,
	.city :global(input) {
		scroll-margin-block: 6rem;
	}
	.city {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.city__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-right: calc(-1 * var(--rt-space-2));
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.city__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
