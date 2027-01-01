<script>
	import { untrack } from 'svelte';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { CARD, STAGE, placeOnRing, shortestTurn } from './orbit.js';

	let { houses = [], index = 0, loading = false, onpick } = $props();

	const LOADING_CARDS = [0, 1, 2];

	const SWIPE = 40;
	const TURN_MS = 680;

	const turn = new Tween(
		untrack(() => index),
		{ duration: TURN_MS, easing: cubicInOut }
	);
	let from = null;
	let swiped = false;

	const count = $derived(houses.length);
	const next = $derived((index + 1) % count);
	const before = $derived((index - 1 + count) % count);

	$effect(() => {
		const to = index;
		untrack(() =>
			turn.set(shortestTurn(turn.target, to, count), {
				duration: prefersReducedMotion.current ? 0 : TURN_MS
			})
		);
	});

	function press(i) {
		if (swiped) swiped = false;
		else if (count > 1) onpick(i === index ? next : i);
	}

	function lift(event) {
		if (from === null) return;
		const moved = event.clientX - from;
		from = null;
		if (Math.abs(moved) < SWIPE || count < 2) return;
		swiped = true;
		onpick(moved > 0 ? next : before);
	}
</script>

<section class="ring" aria-label="Your properties">
	<div
		class="ring__stage"
		inert={loading}
		role="presentation"
		style:width="{STAGE.width}px"
		style:height="{STAGE.height}px"
		onpointerdown={(event) => {
			from = event.clientX;
			swiped = false;
		}}
		onpointerup={lift}
		onpointercancel={() => (from = null)}
	>
		{#if loading}
			{#each LOADING_CARDS as i (i)}
				{@const place = placeOnRing(i, 0, LOADING_CARDS.length)}
				<div
					class="ring__card"
					style:width="{CARD.width}px"
					style:height="{CARD.height}px"
					style:transform={place.transform}
					style:z-index={place.depth}
				>
					<Button variant="ghost">
						<span class="ring__photo"></span>
						<span class="ring__words">
							<b><Skeleton width="5rem" /></b>
							<small><Skeleton width="4rem" /></small>
						</span>
					</Button>
				</div>
			{/each}
		{/if}
		{#each houses as house, i (house.id)}
			{@const place = placeOnRing(i, turn.current, count)}
			{#if place.shown}
				<div
					class="ring__card"
					style:width="{CARD.width}px"
					style:height="{CARD.height}px"
					style:transform={place.transform}
					style:z-index={place.depth}
				>
					<Button
						variant="ghost"
						aria-current={i === index ? 'true' : undefined}
						aria-label={i === index
							? `${house.address}, ${house.city}${count > 1 ? `. Show the next house, ${houses[next].address}` : ''}`
							: `Show ${house.address}, ${house.city}`}
						onclick={() => press(i)}
					>
						<span class="ring__photo">
							{#if house.image}<img src={house.image} alt="" draggable="false" />
							{:else}<Icon name="home" size={32} />{/if}
						</span>
						<span class="ring__words">
							<b>{house.address}</b>
							<small>{house.city}</small>
						</span>
					</Button>
				</div>
			{/if}
		{/each}
	</div>
	{#if loading}
		<div class="ring__nav"><Skeleton width="6rem" /></div>
	{:else if count > 1}
		<div class="ring__nav">
			<Button
				variant="outline"
				size="glyph"
				shape="circle"
				aria-label="Previous house, {houses[before].address}"
				onclick={() => onpick(before)}><Icon name="chevron-left" size={18} /></Button
			>
			<span aria-live="polite">House {index + 1} of {count}</span>
			<Button
				variant="outline"
				size="glyph"
				shape="circle"
				aria-label="Next house, {houses[next].address}"
				onclick={() => onpick(next)}><Icon name="chevron-right" size={18} /></Button
			>
		</div>
	{/if}
</section>

<style>
	.ring {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.ring__stage {
		position: relative;
		isolation: isolate;
		max-width: 100%;
		touch-action: pan-y;
		user-select: none;
	}
	.ring__card {
		position: absolute;
		top: 0;
		left: 0;
	}
	.ring__card :global(.rt-button) {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: 0;
		overflow: hidden;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 4px solid var(--rt-blue);
		border-radius: var(--rt-radius-card);
		outline: 2px solid var(--rt-ink);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		text-align: left;
	}
	.ring__card :global(.rt-button:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.ring__photo {
		display: grid;
		flex: 1;
		place-items: center;
		overflow: hidden;
		min-height: 0;
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.ring__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.ring__words {
		display: block;
		flex: none;
		padding: var(--rt-space-2);
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.ring__words b,
	.ring__words small {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.ring__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.ring__words small {
		font-weight: var(--rt-weight-regular);
	}
	.ring__nav {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
