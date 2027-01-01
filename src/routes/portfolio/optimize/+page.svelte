<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInKnown } from '#lib/signInState.js';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { getPortfolioMode } from '#lib/portfolio/guest.js';
	import { ADD, LIST, reviewLink } from '#lib/doors/links.js';
	import { loadDoors, saveHouse } from '#lib/doors/save.js';
	import { areasFor } from '#lib/optimize/areas.js';
	import { EXAMPLE_RATE } from '#lib/optimize/assumptions.js';
	import { clashes, findMoves, isOption } from '#lib/optimize/moves.js';
	import { reviewRate } from '#lib/optimize/rate.js';
	import HouseReview from '#lib/optimize/HouseReview.svelte';
	import PortfolioReview from '#lib/optimize/PortfolioReview.svelte';

	const ctx = useClerkContext();
	const userId = $derived(ctx.auth.userId ?? '');

	let houses = $state.raw([]);
	let areas = $state.raw({});
	let rate = $state.raw(EXAMPLE_RATE);
	let loading = $state(true);
	let demo = $state(false);
	let problem = $state('');
	let goal = $state('cash');
	let plan = $state([]);

	const moves = $derived(findMoves(houses, areas, rate));
	const listing = $derived(page.url.searchParams.get('view') === 'all');
	const quickest = $derived(moves.find((move) => move.houseId && isOption(move))?.houseId);
	const kept = $derived(plan.filter((id) => moves.some((move) => move.id === id)));
	const at = (id) => houses.findIndex((house) => house.id === id);
	const index = $derived.by(() => {
		const asked = at(page.url.searchParams.get('house'));
		return asked >= 0 ? asked : Math.max(at(quickest), 0);
	});

	async function load() {
		loading = true;
		problem = '';
		const asked = userId;
		demo = getPortfolioMode(userId ? 'mine' : 'demo') === 'demo';
		try {
			const found = await loadDoors({ demo, userId });
			const [nearby, today] = await Promise.all([areasFor(found.houses), reviewRate()]);
			if (asked !== userId) return;
			houses = found.houses;
			areas = nearby;
			rate = today;
		} catch (err) {
			problem = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		if (!signInKnown(ctx)) return;
		void userId;
		load();
	});

	function toggle(move) {
		if (kept.includes(move.id)) {
			plan = kept.filter((id) => id !== move.id);
			return;
		}
		const against = new Set(moves.filter((other) => clashes(move, other)).map((other) => other.id));
		plan = [...kept.filter((id) => !against.has(id)), move.id];
	}

	async function saveUnitRent(house, unitRent) {
		const changed = { ...house, unitRent };
		houses = houses.map((home) => (home.id === house.id ? changed : home));
		if (demo) return '';
		try {
			return (await saveHouse(changed, userId)).warning;
		} catch (err) {
			return `This rent didn’t save. ${err.message}`;
		}
	}

	const show = (i, top = false) => goto(reviewLink(houses[i].id), { replace: true, reset: top });
</script>

<svelte:head><title>Optimize my portfolio · RealTalk</title></svelte:head>

<PageSheet title="Optimize my portfolio" ruled={false}>
	{#snippet toolbar()}
		<div class="optimize__top">
			<Button variant="tint" size="compact" href={LIST}
				><Icon name="arrow-left" size={18} /> Back to My doors</Button
			>
			{#if demo}<span>These are the demo homes. Add your own to see your ideas.</span>{/if}
		</div>
	{/snippet}
	{#if problem}
		<EmptyState icon="info" title="Your doors didn’t load" note={problem}>
			{#snippet action()}<Button variant="outline" onclick={load}>Try again</Button>{/snippet}
		</EmptyState>
	{:else if !loading && !houses.length}
		<EmptyState
			icon="home"
			title="Add a property first"
			note="Once your properties are in My doors, we’ll show you what could help each one."
		>
			{#snippet action()}<Button href={ADD}>Add a property</Button>{/snippet}
		</EmptyState>
	{:else if !listing}
		<HouseReview
			{houses}
			{index}
			{moves}
			{rate}
			{goal}
			{loading}
			area={areas[houses[index]?.id]}
			plan={kept}
			ongoal={(id) => (goal = id)}
			ontoggle={toggle}
			onunitrent={saveUnitRent}
			onpick={show}
		/>
	{:else}
		<PortfolioReview
			{houses}
			{moves}
			{goal}
			{loading}
			plan={kept}
			ongoal={(id) => (goal = id)}
			ontoggle={toggle}
		/>
	{/if}
</PageSheet>

<style>
	.optimize__top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
