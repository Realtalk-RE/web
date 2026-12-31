<script module>
	const lastPlaces = new Map();
</script>

<script>
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import Button from '../Button/Button.svelte';
	import EmptyState from '../EmptyState/EmptyState.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import Sheet from '../Sheet/Sheet.svelte';

	const SEARCH_FROM = 7;
	const FILTER_FROM = 3;
	const EDGE_SLACK = 2;
	const GLIDE_MS = 320;

	let {
		items = [],
		active = '',
		label = 'Sections',
		extra = null,
		onpick,
		onfollow,
		children
	} = $props();

	let rail = $state();
	let open = $state(false);
	let query = $state('');
	let fadeStart = $state(false);
	let fadeEnd = $state(true);

	const words = $derived(query.trim().toLowerCase());
	const found = $derived(items.filter((item) => item.label.toLowerCase().includes(words)));
	const hasFilter = $derived(items.length >= FILTER_FROM || Boolean(extra));
	const hasSearch = $derived(items.length >= SEARCH_FROM);

	function rememberThumb() {
		const thumb = rail?.querySelector('[data-thumb]');
		if (!thumb || !rail.clientWidth) return;
		const box = thumb.getBoundingClientRect();
		lastPlaces.set(label, {
			left: box.left - rail.getBoundingClientRect().left + rail.scrollLeft,
			width: box.width,
			scroll: rail.scrollLeft
		});
	}

	function onScroll() {
		if (!rail) return;
		const place = lastPlaces.get(label);
		if (place) place.scroll = rail.scrollLeft;
		trackEdges();
	}

	function glideThumb(thumb, from) {
		const pill = thumb.parentElement;
		const distance = from.left - pill.offsetLeft;
		if (Math.abs(distance) < 0.5 && Math.abs(from.width - pill.offsetWidth) < 0.5) return;
		const easing =
			getComputedStyle(rail).getPropertyValue('--rt-motion-ease-out').trim() || 'ease-out';
		thumb.animate(
			[
				{ transform: `translateX(${distance}px)`, width: `${from.width}px` },
				{ transform: 'none', width: `${pill.offsetWidth}px` }
			],
			{ duration: GLIDE_MS, easing }
		);
	}

	function trackEdges() {
		if (!rail) return;
		fadeStart = rail.scrollLeft > EDGE_SLACK;
		fadeEnd = rail.scrollLeft + rail.clientWidth < rail.scrollWidth - EDGE_SLACK;
	}

	$effect.pre(() => {
		void active;
		untrack(rememberThumb);
	});

	$effect(() => {
		void active;
		void items;
		const thumb = rail?.querySelector('[data-thumb]');
		if (thumb && rail.clientWidth) {
			const pill = thumb.parentElement;
			const from = lastPlaces.get(label);
			const still = prefersReducedMotion.current;
			if (from) rail.scrollTo({ left: from.scroll, behavior: 'instant' });
			if (from && !still) glideThumb(thumb, from);
			rail.scrollTo({
				left: pill.offsetLeft - (rail.clientWidth - pill.offsetWidth) / 2,
				behavior: from && !still ? 'smooth' : 'instant'
			});
			lastPlaces.set(label, {
				left: pill.offsetLeft,
				width: pill.offsetWidth,
				scroll: rail.scrollLeft
			});
		}
		untrack(trackEdges);
	});

	$effect(() => {
		if (!rail) return;
		const watcher = new ResizeObserver(trackEdges);
		watcher.observe(rail);
		return () => watcher.disconnect();
	});

	function show() {
		query = '';
		open = true;
	}

	function choose(event, item) {
		open = false;
		if (item.href) onfollow?.(event, item);
		else onpick?.(item.id);
	}
</script>

{#snippet face(item)}
	<span>{item.label}</span>
	{#if item.count !== undefined}<span class="rt-sub-menu__count">{item.count}</span>{/if}
{/snippet}

{#snippet pillThumb(kind, current)}
	{#if current && kind === 'pill'}<span class="rt-sub-menu__thumb" data-thumb></span>{/if}
{/snippet}

{#snippet option(item, kind)}
	{@const current = item.id === active}
	{#if item.href}
		<a
			class="rt-sub-menu__{kind}"
			href={item.href}
			aria-current={current ? 'page' : undefined}
			data-current={current || undefined}
			data-sveltekit-reset={item.reset === false ? 'false' : undefined}
			onclick={(event) => choose(event, item)}
		>
			{@render pillThumb(kind, current)}
			{@render face(item)}
		</a>
	{:else}
		<button
			type="button"
			class="rt-sub-menu__{kind}"
			aria-pressed={current}
			data-current={current || undefined}
			onclick={(event) => choose(event, item)}
		>
			{@render pillThumb(kind, current)}
			{@render face(item)}
		</button>
	{/if}
{/snippet}

{#if children}<div class="rt-sub-menu__wide">{@render children()}</div>{/if}

<nav class="rt-sub-menu" class:rt-sub-menu--filter={hasFilter} aria-label={label}>
	<div
		bind:this={rail}
		class="rt-sub-menu__rail"
		class:rt-sub-menu__rail--fade-start={fadeStart}
		class:rt-sub-menu__rail--fade-end={fadeEnd}
		onscroll={onScroll}
	>
		{#each items as item (item.id)}{@render option(item, 'pill')}{/each}
	</div>
	{#if hasFilter}
		<button
			type="button"
			class="rt-sub-menu__filter"
			aria-label="All of {label}"
			aria-haspopup="dialog"
			onclick={show}
		>
			<Icon name="filter" size={24} />
		</button>
	{/if}
</nav>

<Sheet bind:open {label}>
	<div class="rt-sub-menu__sheet">
		<header class="rt-sub-menu__head">
			<Button
				variant="outline"
				shape="circle"
				size="compact"
				aria-label="Close"
				onclick={() => (open = false)}
			>
				<Icon name="x" size={20} />
			</Button>
			<h2>{label}</h2>
		</header>
		{#if hasSearch}
			<Input kind="search" label="Search {label}" placeholder="Search" bind:value={query} />
		{/if}
		{#if found.length}
			<ul class="rt-sub-menu__list">
				{#each found as item (item.id)}<li>{@render option(item, 'row')}</li>{/each}
			</ul>
		{:else}
			<EmptyState icon="search" title="No matches" note="Try another word.">
				{#snippet action()}<Button onclick={() => (query = '')}>Clear search</Button>{/snippet}
			</EmptyState>
		{/if}
		{#if extra && !words}
			<h3 class="rt-sub-menu__extra">{extra.label}</h3>
			<ul class="rt-sub-menu__list">
				{#each extra.options as choice (choice.id)}
					{@const on = extra.selected.includes(choice.id)}
					<li>
						<button
							type="button"
							class="rt-sub-menu__row"
							aria-pressed={on}
							onclick={() => extra.onchange?.(choice.id)}
						>
							<span>{choice.label}</span>
							{#if on}<span class="rt-sub-menu__check"><Icon name="check" size={18} /></span>{/if}
						</button>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</Sheet>

<style>
	.rt-sub-menu__wide {
		display: contents;
	}
	.rt-sub-menu {
		display: none;
	}

	@media (max-width: 767px) {
		.rt-sub-menu__wide {
			display: none;
		}
		.rt-sub-menu {
			display: flex;
			flex: 1;
			align-items: center;
			min-width: 0;
			margin-inline: calc(-1 * var(--rt-bleed, 0rem));
			font-family: var(--rt-font-family);
		}
	}

	.rt-sub-menu--filter {
		padding-inline-end: calc(var(--rt-bleed, 0rem) - var(--rt-space-2));
	}

	.rt-sub-menu__rail {
		--fade-start: 0rem;
		--fade-end: 0rem;
		position: relative;
		isolation: isolate;
		display: flex;
		flex: 1;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: var(--rt-space-2) max(var(--rt-bleed, 0rem), var(--rt-space-1));
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
		mask-image: linear-gradient(
			90deg,
			transparent,
			#000 var(--fade-start),
			#000 calc(100% - var(--fade-end)),
			transparent
		);
	}
	.rt-sub-menu__rail::-webkit-scrollbar {
		display: none;
	}
	.rt-sub-menu__rail--fade-start {
		--fade-start: 2rem;
	}
	.rt-sub-menu__rail--fade-end {
		--fade-end: 2rem;
	}

	.rt-sub-menu__pill {
		position: relative;
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.25rem;
		padding: 0 var(--rt-space-4);
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
		cursor: pointer;
	}
	.rt-sub-menu__pill::before {
		content: '';
		position: absolute;
		inset: calc(-1 * var(--rt-space-1)) 0;
	}
	.rt-sub-menu__pill[data-current] {
		color: var(--rt-ink);
	}
	.rt-sub-menu__pill > span:not(.rt-sub-menu__thumb) {
		position: relative;
		z-index: calc(var(--rt-z-raised) + 1);
	}
	.rt-sub-menu__thumb {
		position: absolute;
		inset-block: 0;
		left: 0;
		z-index: var(--rt-z-raised);
		width: 100%;
		border-radius: inherit;
		background: var(--rt-paper);
		pointer-events: none;
		box-shadow:
			inset 0 0 0 1.5px var(--rt-line),
			0 0 0 1.5px var(--rt-paper),
			0 0 0 3.5px var(--rt-wash);
	}
	.rt-sub-menu__count {
		font-weight: 400;
		font-variant-numeric: tabular-nums;
	}

	.rt-sub-menu__filter {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-sub-menu__sheet {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-3) var(--rt-space-4) var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-sub-menu__head {
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem;
		align-items: center;
	}
	.rt-sub-menu__head h2,
	.rt-sub-menu__extra {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-sub-menu__head h2 {
		text-align: center;
	}
	.rt-sub-menu__extra {
		padding: var(--rt-space-4) var(--rt-space-2) 0;
		border-top: 1px solid var(--rt-line);
	}
	.rt-sub-menu__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-sub-menu__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		box-sizing: border-box;
		width: 100%;
		min-height: 3rem;
		padding: 0 var(--rt-space-2);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: none;
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}
	.rt-sub-menu__row[data-current]::after {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		margin-inline-start: auto;
		border-radius: 50%;
		background: var(--rt-ink);
	}
	.rt-sub-menu__check {
		display: inline-flex;
		margin-inline-start: auto;
	}
	.rt-sub-menu__pill:focus-visible,
	.rt-sub-menu__row:focus-visible,
	.rt-sub-menu__filter:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>
