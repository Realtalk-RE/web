<script>
	import Logo from '../Logo/Logo.svelte';
	import Icon from '../Icon/Icon.svelte';
	import LiveRoom from '../LiveRoom/LiveRoom.svelte';
	import Ticker from '../Ticker/Ticker.svelte';
	import Pager from '../Pager/Pager.svelte';
	import MastheadAccount from './MastheadAccount.svelte';
	import { flushSync } from 'svelte';

	let {
		variant = 'desktop',
		bar = 'default',
		sections = [],
		active = '',
		menuOpen = false,
		account = 'signedOut',
		freeLeft = 4,
		avatar = '',
		alerts = 0,
		market = '',
		live = null,
		tickers = [],
		paged = false,
		query = $bindable(''),
		results = [],
		menu,
		onsection,
		onmenu,
		onsearch,
		onselect,
		onsignin,
		onsubscribe,
		onmarket,
		onmarkets,
		onaccount,
		onsaved,
		onalerts
	} = $props();

	const resultsId = $props.id();
	let strip = $state();
	let searchOpen = $state(false);
	let anchor = $state({ x: 0, y: 0 });
	let activeIndex = $state(0);
	let topBar;
	let mobileBar;
	let searchForm;
	let searchBar;
	let searchScrim;
	let searchResults = $state();
	let searchInput;
	let searchTrigger = null;
	let closing = false;

	const hasQuery = $derived(query.trim().length > 0);
	const activeResult = $derived(results[activeIndex]);

	$effect(() => {
		results;
		activeIndex = 0;
	});

	function anchorToTopBar() {
		const rect = (variant === 'mobile' ? mobileBar : topBar)?.getBoundingClientRect();
		if (!rect?.height) {
			anchor = { x: window.innerWidth / 2, y: 0 };
			return;
		}
		anchor = { x: rect.left + rect.width / 2, y: Math.max(rect.top, 0) + rect.height / 2 };
	}

	function mastheadIsShown() {
		return ((variant === 'mobile' ? mobileBar : topBar)?.getClientRects().length ?? 0) > 0;
	}

	function mountOnBody(node) {
		document.body.appendChild(node);
		return () => node.remove();
	}

	function moveActive(step) {
		if (!results.length) return;
		activeIndex = (activeIndex + step + results.length) % results.length;
		document
			.getElementById(`${resultsId}-${activeIndex}`)
			?.scrollIntoView({ block: 'nearest' });
	}

	function searchKeydown(e) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			moveActive(1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			moveActive(-1);
		}
	}

	const MORPH_MS = 240;
	const MORPH_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

	function page(direction) {
		strip?.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: 'smooth' });
	}

	function reducedMotion() {
		return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	function morphTransform(from, to) {
		const sx = from.width / to.width;
		const sy = from.height / to.height;
		return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx}, ${sy})`;
	}

	function openSearch(trigger) {
		if (searchOpen) return;
		flushSync(() => {
			anchorToTopBar();
			searchOpen = true;
			searchTrigger = trigger ?? null;
		});
		searchInput.focus({ preventScroll: true });
		if (reducedMotion()) return;

		const to = searchBar.getBoundingClientRect();
		const from = searchTrigger?.getBoundingClientRect();
		if (from?.width) {
			searchBar.animate(
				[
					{ transform: morphTransform(from, to), opacity: 0.6 },
					{ transform: 'none', opacity: 1 }
				],
				{ duration: MORPH_MS, easing: MORPH_EASE }
			);
		} else {
			searchBar.animate(
				[
					{ transform: 'translateY(-0.5rem)', opacity: 0 },
					{ transform: 'none', opacity: 1 }
				],
				{ duration: MORPH_MS, easing: MORPH_EASE }
			);
		}
		searchScrim.animate([{ opacity: 0 }, { opacity: 0.4 }], { duration: MORPH_MS });
	}

	function closeSearch() {
		if (!searchOpen || closing) return;
		const trigger = searchTrigger;
		const finish = () => {
			closing = false;
			searchOpen = false;
			if (trigger instanceof HTMLButtonElement) trigger.focus({ preventScroll: true });
		};
		const to = trigger?.getBoundingClientRect();
		if (reducedMotion() || !to?.width) return finish();

		closing = true;
		const from = searchBar.getBoundingClientRect();
		const animation = searchBar.animate(
			[
				{ transform: 'none', opacity: 1 },
				{ transform: morphTransform(to, from), opacity: 0.6 }
			],
			{ duration: MORPH_MS, easing: MORPH_EASE }
		);
		searchScrim.animate([{ opacity: 0.4 }, { opacity: 0 }], { duration: MORPH_MS });
		searchResults?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MORPH_MS, fill: 'forwards' });
		animation.onfinish = finish;
	}

	function submitSearch(e) {
		e.preventDefault();
		if (activeResult) {
			onselect?.(activeResult);
			closeSearch();
		} else if (hasQuery) {
			onsearch?.(query);
		}
	}
</script>

<svelte:window
	onresize={() => searchOpen && anchorToTopBar()}
	onkeydown={(e) => {
		if (e.key === 'Escape') {
			if (searchOpen) closeSearch();
			else if (menuOpen) onmenu?.();
		} else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
			if (!mastheadIsShown()) return;
			e.preventDefault();
			openSearch(searchForm);
		}
	}}
/>

{#snippet lockup(size)}
	<a href="/" class="rt-masthead__lockup rt-masthead__lockup--{size}" aria-label="realtalk home">
		<Logo kind="lockup" tone="ink" size={24} />
	</a>
{/snippet}

{#if variant === 'mobile'}
	<header class="rt-masthead rt-masthead--mobile">
		<div class="rt-masthead__mbar" bind:this={mobileBar}>
			<button
				type="button"
				class="rt-masthead__icon"
				aria-label="Menu"
				aria-expanded={menuOpen}
				onclick={() => onmenu?.()}
			>
				<Icon name="menu" size={22} />
			</button>
			{@render lockup('mobile')}
			<button
				type="button"
				class="rt-masthead__icon"
				aria-label="Search"
				onclick={(e) => openSearch(e.currentTarget)}
			>
				<Icon name="search" size={22} />
			</button>
		</div>
		{#if live || tickers.length}
			<div class="rt-masthead__mstrip">
				{#if live}<div class="rt-masthead__mrow"><LiveRoom {...live} full /></div>{/if}
				{#if tickers.length}
					<div class="rt-masthead__mrow rt-masthead__scroll">
						{#each tickers as t (t.name)}<Ticker {...t} variant="compact" />{/each}
					</div>
				{/if}
			</div>
		{/if}
	</header>
{:else}
	<header class="rt-masthead rt-masthead--desktop" class:rt-masthead--accent={bar === 'accent'}>
		<div class="rt-masthead__row rt-masthead__top" bind:this={topBar}>
			{@render lockup('desktop')}
			<form
				class="rt-masthead__search"
				role="search"
				bind:this={searchForm}
				onsubmit={submitSearch}
			>
				<label for="rt-masthead-q" class="rt-masthead__sr">Search</label>
				<span class="rt-masthead__search-icon"><Icon name="search" size={18} /></span>
				<input
					id="rt-masthead-q"
					bind:value={query}
					placeholder="Search markets, deals, articles, people"
					autocomplete="off"
					onfocus={() => openSearch(searchForm)}
				/>
				<kbd aria-hidden="true">⌘K</kbd>
			</form>
			<MastheadAccount
				{account}
				{freeLeft}
				{avatar}
				{alerts}
				{onsignin}
				{onsubscribe}
				{onaccount}
				{onsaved}
				{onalerts}
			/>
		</div>

		{#if live}
			<!-- Live sits between the search row and the sections, and only while it's live. -->
			<div class="rt-masthead__row rt-masthead__live"><LiveRoom {...live} full /></div>
		{/if}

		<nav class="rt-masthead__row rt-masthead__sections" aria-label="Sections">
			{#each sections as s (s.id)}
				<button
					type="button"
					class="rt-masthead__section"
					class:rt-masthead__section--active={s.id === active || (s.menu && menuOpen)}
					aria-current={s.id === active ? 'page' : undefined}
					aria-expanded={s.menu ? menuOpen : undefined}
					onclick={() => (s.menu ? onmenu?.() : onsection?.(s.id))}
				>
					{s.label}
					{#if s.menu}
						<span class="rt-masthead__caret" class:rt-masthead__caret--open={menuOpen}
							><Icon name="chevron-down" size={16} /></span
						>
					{/if}
				</button>
			{/each}
			{#if market}
				<button
					type="button"
					class="rt-masthead__section rt-masthead__section--active rt-masthead__market"
					onclick={() => onmarket?.()}
				>
					<Icon name="pin" size={16} />{market}<Icon name="chevron-down" size={16} />
				</button>
			{/if}
		</nav>

		{#if tickers.length}
			<div class="rt-masthead__strip-wrap">
				<div class="rt-masthead__row rt-masthead__strip">
					{#if tickers.length}
						<button
							type="button"
							class="rt-masthead__section rt-masthead__markets"
							onclick={() => onmarkets?.()}
						>
							Your markets<Icon name="chevron-down" size={16} />
						</button>
						<div class="rt-masthead__scroll rt-masthead__scroll--fade" bind:this={strip}>
							{#each tickers as t (t.name)}<Ticker
									{...t}
									href={t.href ?? '#'}
									variant="strip"
								/>{/each}
						</div>
						{#if paged}<Pager onprev={() => page(-1)} onnext={() => page(1)} />{/if}
					{/if}
				</div>
			</div>
		{/if}

		{#if menuOpen && menu}
			<div class="rt-masthead__menu" class:rt-masthead__menu--under-live={live}>
				<div class="rt-masthead__menu-inner">{@render menu()}</div>
			</div>
		{/if}
	</header>
{/if}

{#if searchOpen}
	<div class="rt-masthead__layer" role="dialog" aria-modal="true" aria-label="Search" {@attach mountOnBody}>
		<div class="rt-masthead__scrim" bind:this={searchScrim} onclick={closeSearch} aria-hidden="true"></div>
		<div class="rt-masthead__dock" style:--rt-masthead-x="{anchor.x}px" style:--rt-masthead-y="{anchor.y}px">
			<form class="rt-masthead__sbar" role="search" bind:this={searchBar} onsubmit={submitSearch}>
				<span class="rt-masthead__search-icon"><Icon name="search" size={18} /></span>
				<input
					bind:this={searchInput}
					bind:value={query}
					type="text"
					role="combobox"
					enterkeyhint="search"
					placeholder="Search markets, deals, articles, people"
					aria-label="Search"
					aria-expanded={results.length > 0}
					aria-controls={resultsId}
					aria-activedescendant={activeResult ? `${resultsId}-${activeIndex}` : undefined}
					autocomplete="off"
					onkeydown={searchKeydown}
				/>
				<button type="button" class="rt-masthead__sclose" aria-label="Close search" onclick={closeSearch}>
					<Icon name="x" size={18} />
				</button>
			</form>
			{#if results.length}
				<ul class="rt-masthead__results" id={resultsId} role="listbox" aria-label="Results" bind:this={searchResults}>
					{#each results as result, i (result.href)}
						<li role="presentation">
							<a
								id="{resultsId}-{i}"
								class="rt-masthead__result"
								class:rt-masthead__result--active={i === activeIndex}
								role="option"
								aria-selected={i === activeIndex}
								href={result.href}
								onpointermove={() => (activeIndex = i)}
								onclick={closeSearch}
							>
								<span class="rt-masthead__result-glyph"><Icon name={result.icon} size={18} /></span>
								<span class="rt-masthead__result-words">
									<b>{result.name}</b>
									{#if result.note}<span>{result.note}</span>{/if}
								</span>
								{#if result.kind}<span class="rt-masthead__result-kind">{result.kind}</span>{/if}
							</a>
						</li>
					{/each}
				</ul>
			{:else if hasQuery}
				<p class="rt-masthead__results rt-masthead__empty" role="status" bind:this={searchResults}>
					No matches for “{query.trim()}”
				</p>
			{/if}
		</div>
	</div>
{/if}

<style>
	.rt-masthead {
		position: relative;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-masthead--desktop {
		z-index: 20;
		box-shadow: 0 1px 0 var(--rt-line);
	}

	.rt-masthead__row {
		max-width: 100rem;
		margin: 0 auto;
		padding: 0 2rem;
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}

	.rt-masthead__top {
		height: 4.5rem;
		gap: 1.5rem;
	}

	/* The lockup is the Logo's own (mark on the word's baseline); this is just the link. */
	.rt-masthead__lockup {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-masthead__lockup:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__search {
		position: relative;
		flex: 1;
		max-width: 35rem;
		margin: 0 auto;
	}

	.rt-masthead__search-icon {
		position: absolute;
		left: 1rem;
		top: 50%;
		display: flex;
		transform: translateY(-50%);
		color: var(--rt-ink-2);
	}

	.rt-masthead__search input {
		width: 100%;
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 4rem 0 2.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font: inherit;
		color: var(--rt-ink);
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
	}

	.rt-masthead__search input::placeholder {
		color: var(--rt-ink-2);
	}

	.rt-masthead__search input:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__search kbd {
		position: absolute;
		right: 0.625rem;
		top: 50%;
		transform: translateY(-50%);
		height: 1.5rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: 1.5rem;
		color: var(--rt-ink-2);
	}

	.rt-masthead__section {
		position: relative;
		isolation: isolate;
		flex: none;
		display: flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0 0.75rem;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	.rt-masthead__section:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-masthead__section::before {
		content: '';
		position: absolute;
		inset: 0.5rem 0;
		z-index: -1;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		opacity: 0;
		transition: opacity 120ms ease-out;
	}

	.rt-masthead__section:hover {
		color: var(--rt-ink);
	}

	.rt-masthead__section:hover::before {
		opacity: 1;
	}

	.rt-masthead__section--active {
		color: var(--rt-ink);
	}

	.rt-masthead__section[aria-current='page'] {
		box-shadow: inset 0 -2px 0 var(--rt-ink);
	}

	.rt-masthead__sections {
		height: 3.25rem;
		padding-inline: 2rem;
		align-items: stretch;
		gap: 0.25rem;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-masthead__caret {
		display: flex;
		transition: transform 120ms ease-out;
	}

	.rt-masthead__caret--open {
		transform: rotate(180deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-masthead__section::before {
			transition: none;
		}
	}

	.rt-masthead__market {
		margin-left: auto;
		gap: 0.375rem;
	}

	.rt-masthead__strip-wrap {
		border-top: 1px solid var(--rt-line);
	}

	/* The live row: the pill across the full row, no rules around it. */
	.rt-masthead__live {
		height: 3.75rem;
	}

	.rt-masthead__strip {
		height: 3.75rem;
		gap: 0.75rem;
	}

	.rt-masthead__markets {
		height: 2.75rem;
		color: var(--rt-ink);
	}

	.rt-masthead__scroll {
		display: flex;
		gap: 0.5rem;
		min-width: 0;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-masthead__scroll--fade {
		flex: 1;
		mask-image: linear-gradient(to right, black 92%, transparent);
	}

	/* The N2 menu: 4px under the sections row, over the strip and the page. */
	.rt-masthead__menu {
		position: absolute;
		left: 0;
		right: 0;
		top: 8rem;
		z-index: 25;
	}
	.rt-masthead__menu--under-live {
		top: 11.75rem;
	}

	.rt-masthead__menu-inner {
		max-width: 100rem;
		margin: 0 auto;
		padding: 0 2rem;
		box-sizing: border-box;
	}

	/* Mobile — N6: 44 · lockup · 44 grid, then the live room and ticker chips. */
	.rt-masthead--mobile {
		background: transparent;
	}

	.rt-masthead__mbar {
		display: grid;
		grid-template-columns: 2.75rem 1fr 2.75rem;
		align-items: center;
		padding: 0.5rem 0.75rem;
		box-shadow: inset 0 -1px 0 var(--rt-line);
	}

	.rt-masthead__icon {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-masthead__icon:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-masthead__mstrip {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0 1.25rem 1.25rem;
	}

	.rt-masthead__mrow {
		display: flex;
		gap: 0.5rem;
		margin: 0 -1.25rem;
		padding: 0 1.25rem;
		overflow: hidden;
	}

	.rt-masthead__mrow.rt-masthead__scroll {
		overflow-x: auto;
	}

	.rt-masthead__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	.rt-masthead__layer {
		position: fixed;
		inset: 0;
		z-index: 60;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-masthead__scrim {
		position: absolute;
		inset: 0;
		background: var(--rt-ink);
		opacity: 0.4;
		cursor: pointer;
	}

	.rt-masthead__dock {
		--rt-masthead-sbar-height: 3rem;
		position: absolute;
		left: var(--rt-masthead-x);
		top: var(--rt-masthead-y);
		width: min(35rem, calc(100% - 2rem));
		translate: -50% calc(var(--rt-masthead-sbar-height) / -2);
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.rt-masthead__sbar {
		position: relative;
		height: var(--rt-masthead-sbar-height);
		box-sizing: border-box;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0 0.375rem 0 1rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
		transform-origin: 0 0;
	}

	.rt-masthead__sbar .rt-masthead__search-icon {
		position: static;
		transform: none;
		flex: none;
	}

	.rt-masthead__sbar input {
		flex: 1;
		min-width: 0;
		height: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		font: inherit;
		color: var(--rt-ink);
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
	}

	.rt-masthead__sbar input::placeholder {
		color: var(--rt-ink-2);
	}

	.rt-masthead__sbar input:focus {
		outline: none;
	}

	.rt-masthead__sclose {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-masthead__sclose:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__results {
		max-height: calc(100dvh - var(--rt-masthead-y) - var(--rt-masthead-sbar-height));
		margin: 0;
		padding: 0.5rem;
		box-sizing: border-box;
		overflow-y: auto;
		overscroll-behavior: contain;
		list-style: none;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-masthead__result {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.25rem;
		padding: 0.375rem 0.75rem 0.375rem 0.375rem;
		border-radius: var(--rt-radius-pill);
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-masthead__result--active {
		background: var(--rt-wash);
	}

	.rt-masthead__result-glyph {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}

	.rt-masthead__result--active .rt-masthead__result-glyph {
		background: var(--rt-paper);
	}

	.rt-masthead__result-words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-masthead__result-words b,
	.rt-masthead__result-words span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-masthead__result-words b {
		font-weight: 600;
	}

	.rt-masthead__result-words span,
	.rt-masthead__result-kind {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-masthead__result-kind {
		flex: none;
	}

	.rt-masthead__empty {
		padding: 1rem 1.25rem;
		color: var(--rt-ink-2);
	}

	@media (max-width: 767px) {
		.rt-masthead__row {
			padding: 0 1rem;
		}

		.rt-masthead__sbar {
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
		}

		.rt-masthead__search kbd,
		.rt-masthead__top :global(.rt-meter) {
			display: none;
		}
	}

	.rt-masthead--accent .rt-masthead__top {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}

	.rt-masthead--accent .rt-masthead__lockup :global(.rt-logo--lockup) {
		color: var(--rt-on-cta);
	}

	.rt-masthead--accent .rt-masthead__search input {
		background: var(--rt-paper);
	}

	.rt-masthead--accent :global(.rt-masthead-account .rt-masthead-account__text) {
		color: var(--rt-on-cta);
	}

	.rt-masthead--accent :global(.rt-masthead-account .rt-button--primary) {
		background: var(--rt-paper);
		color: var(--rt-blue);
	}
</style>
