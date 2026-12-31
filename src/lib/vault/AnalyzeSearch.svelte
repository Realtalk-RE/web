<script>
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import { addByAddress, fillIn, looksLikeAddress } from './addHome.js';
	import { BOARD } from './deals.js';

	let { member = false, signInHref = '', onadded } = $props();

	let query = $state('');
	let error = $state('');
	let note = $state('');

	async function submit(event) {
		event.preventDefault();
		if (!query.trim()) return;
		note = '';
		error = looksLikeAddress(query) ? '' : 'Type the street, city and state.';
		if (error) return;
		if (!member) return goto(signInHref);
		const { deal, existed } = addByAddress(query);
		query = '';
		if (existed && deal.stage !== 'analyze')
			note = `That home is already in ${BOARD.find((s) => s.id === deal.stage)?.label}.`;
		onadded?.();
		if (!existed && (await fillIn(deal.address, lookupProperty))) onadded?.();
	}
</script>

<form class="analyze-search" role="search" aria-label="Add a home by address" onsubmit={submit}>
	<div class="analyze-search__box">
		<Input
			label="Type an address"
			placeholder="123 Main St, City, ST"
			autocomplete="street-address"
			bind:value={query}
			{error}
		/>
	</div>
	<Button
		variant="tint"
		size="compact"
		shape="circle"
		type="submit"
		disabled={!query.trim()}
		aria-label="Add this address"><Icon name="search" size={16} /></Button
	>
	{#if note}<p class="analyze-search__note" role="status">{note}</p>{/if}
</form>

<style>
	.analyze-search {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.analyze-search__box {
		flex: 1 1 0;
		min-width: 0;
	}
	.analyze-search__note {
		flex: 1 0 100%;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
