<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import { resolveCity, suggestCities } from './cities.js';

	let { locating = false, onpick, onlocate } = $props();

	let query = $state('');

	const suggested = $derived(suggestCities(query));
	const typed = $derived(query.trim().length > 1 ? resolveCity(query) : null);
	const offered = $derived(
		typed && !suggested.some((city) => city.label === typed.label)
			? [...suggested, typed]
			: suggested
	);

	function pick(city) {
		query = '';
		onpick?.(city);
	}

	function submit(event) {
		event.preventDefault();
		if (offered.length) pick(offered[0]);
	}
</script>

<div class="city-search">
	<form class="city-search__row" onsubmit={submit}>
		<div class="city-search__box">
			<Input
				kind="search"
				label="Search by city"
				placeholder="Search by city, like Denver"
				bind:value={query}
			/>
		</div>
		<Button variant="outline" disabled={locating} onclick={onlocate}>
			<Icon name="navigation" size={16} />
			{locating ? 'Finding you…' : 'Near me'}
		</Button>
	</form>
	{#if offered.length}
		<div role="group" aria-label="Matching cities">
			{#each offered as city, i (city.label)}
				<ListRow
					title={city.label}
					compact
					divider={i < offered.length - 1}
					onclick={() => pick(city)}
				>
					{#snippet leading()}<Icon name="pin" size={20} />{/snippet}
				</ListRow>
			{/each}
		</div>
	{/if}
</div>

<style>
	.city-search {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.city-search__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.city-search__box {
		flex: 1;
		min-width: 0;
	}
</style>
