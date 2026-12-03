<script>
	import { flushSync } from 'svelte';
	import Logo from '../Logo/Logo.svelte';
	import Icon from '../Icon/Icon.svelte';
	import LiveRoom from '../LiveRoom/LiveRoom.svelte';
	import Ticker from '../Ticker/Ticker.svelte';
	import Pager from '../Pager/Pager.svelte';
	import MastheadAccount from './MastheadAccount.svelte';

	let {
		variant = 'desktop',
		sections = [],
		active = '',
		menuOpen = false,
		account = 'signedOut',
		freeLeft = 4,
		avatar = '',
		avatarSeed = '',
		alerts = 0,
		market = '',
		live = null,
		tickers = [],
		paged = false,
		searching = false,
		query = $bindable(''),
		searchPlaceholder = 'Search markets, deals, articles, people',
		menu,
		audio,
		sectionsEnd,
		onsection,
		onmenu,
		onsearchopen,
		onsearchclose,
		onsignin,
		onsubscribe,
		onmarket,
		onmarkets,
		onprofile,
		onsettings,
		onsignout,
		onsaved,
		onalerts
	} = $props();

	let strip = $state();
	let phoneField = $state();
	let phoneSearchButton = $state();

	$effect(() => {
		if (searching) phoneField?.focus({ preventScroll: true });
	});

	function page(direction) {
		strip?.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: 'smooth' });
	}

	function openSearch(event) {
		event?.currentTarget?.blur?.();
		onsearchopen?.();
	}

	function openPhoneSearch() {
		flushSync(() => onsearchopen?.());
	}

	function closePhoneSearch() {
		flushSync(() => onsearchclose?.());
		phoneSearchButton?.focus({ preventScroll: true });
	}

	function clearPhoneSearch() {
		query = '';
		phoneField?.focus({ preventScroll: true });
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && menuOpen) onmenu?.();
	}}
/>

{#snippet lockup(size)}
	<a href="/" class="rt-masthead__lockup rt-masthead__lockup--{size}" aria-label="realtalk home">
		<Logo kind="lockup" tone="ink" size={24} animated />
	</a>
{/snippet}

{#if variant === 'mobile'}
	<header class="rt-masthead rt-masthead--mobile">
		<div class="rt-masthead__mbar" class:rt-masthead__mbar--searching={searching}>
			{#if searching}
				<button
					type="button"
					class="rt-masthead__icon"
					aria-label="Close search"
					onclick={closePhoneSearch}
				>
					<Icon name="chevron-left" size={22} />
				</button>
				<form
					class="rt-masthead__msearch"
					data-theme="light"
					role="search"
					onsubmit={(e) => {
						e.preventDefault();
						phoneField?.blur();
					}}
				>
					<span class="rt-masthead__search-icon"><Icon name="search" size={18} /></span>
					<input
						bind:this={phoneField}
						bind:value={query}
						type="text"
						aria-label="Search"
						aria-controls="rt-search-hits"
						enterkeyhint="search"
						autocomplete="off"
						spellcheck="false"
						placeholder={searchPlaceholder}
					/>
					{#if query}
						<button
							type="button"
							class="rt-masthead__clear"
							aria-label="Clear search"
							onclick={clearPhoneSearch}
						>
							<span><Icon name="x" size={14} stroke={3} /></span>
						</button>
					{/if}
				</form>
			{:else}
				<button
					type="button"
					class="rt-masthead__icon rt-masthead__burger"
					class:rt-masthead__burger--open={menuOpen}
					aria-label={menuOpen ? 'Close menu' : 'Menu'}
					aria-expanded={menuOpen}
					onclick={() => onmenu?.()}
				>
					<span class="rt-masthead__burger-bar"></span>
					<span class="rt-masthead__burger-bar"></span>
					<span class="rt-masthead__burger-bar"></span>
				</button>
				{@render lockup('mobile')}
				<button
					bind:this={phoneSearchButton}
					type="button"
					class="rt-masthead__icon"
					aria-label="Search"
					onclick={openPhoneSearch}
				>
					<Icon name="search" size={22} />
				</button>
			{/if}
		</div>
		{#if !searching && (live || tickers.length || audio)}
			<div class="rt-masthead__mstrip">
				{#if audio}<div class="rt-masthead__maudio">{@render audio()}</div>{/if}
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
	<header class="rt-masthead rt-masthead--desktop">
		<div class="rt-masthead__bar">
		<div class="rt-masthead__row rt-masthead__top">
			{@render lockup('desktop')}
			<form
				class="rt-masthead__search"
				data-theme="light"
				role="search"
				onsubmit={(e) => {
					e.preventDefault();
					openSearch();
				}}
			>
				<label for="rt-masthead-q" class="rt-masthead__sr">Search</label>
				<span class="rt-masthead__search-icon"><Icon name="search" size={18} /></span>
				<input
					id="rt-masthead-q"
					placeholder="Search markets, deals, articles, people"
					autocomplete="off"
					onfocus={openSearch}
				/>
				<kbd aria-hidden="true">⌘K</kbd>
			</form>
			<MastheadAccount
				{account}
				{freeLeft}
				{avatar}
				{avatarSeed}
				{alerts}
				{onsignin}
				{onsubscribe}
				{onprofile}
				{onsettings}
				{onsignout}
				{onsaved}
				{onalerts}
			/>
		</div>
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
			{#if sectionsEnd}<div class="rt-masthead__sections-end">{@render sectionsEnd()}</div>{/if}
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

	.rt-masthead__bar {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}

	.rt-masthead__top {
		height: 4.5rem;
		gap: 1.5rem;
	}

	.rt-masthead__bar .rt-masthead__lockup {
		color: var(--rt-on-cta);
	}

	.rt-masthead__bar :global(.rt-logo--lockup.rt-logo--ink),
	.rt-masthead__bar :global(.rt-logo__word) {
		color: var(--rt-on-cta);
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
		background: var(--rt-paper);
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

	.rt-masthead__sections-end {
		flex: none;
		display: flex;
		align-items: center;
		width: min(26rem, 40%);
		margin-left: auto;
	}
	.rt-masthead__sections-end :global(.rt-audio-pill-wrap) {
		width: 100%;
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
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}

	.rt-masthead__mbar .rt-masthead__lockup,
	.rt-masthead__mbar :global(.rt-logo--lockup.rt-logo--ink),
	.rt-masthead__mbar :global(.rt-logo__word) {
		color: var(--rt-on-cta);
	}

	.rt-masthead__icon {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-on-cta);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-masthead__burger {
		position: relative;
		flex-direction: column;
		gap: 0.4141rem;
		-webkit-tap-highlight-color: transparent;
	}

	.rt-masthead__burger-bar {
		display: block;
		width: 1.375rem;
		height: 0.0859rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
		transition:
			transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1),
			opacity 160ms ease-out;
	}

	.rt-masthead__burger--open .rt-masthead__burger-bar:nth-child(1) {
		transform: translateY(0.5rem) rotate(45deg);
	}

	.rt-masthead__burger--open .rt-masthead__burger-bar:nth-child(2) {
		opacity: 0;
		transform: scaleX(0.2);
	}

	.rt-masthead__burger--open .rt-masthead__burger-bar:nth-child(3) {
		transform: translateY(-0.5rem) rotate(-45deg);
	}

	.rt-masthead__burger:active .rt-masthead__burger-bar {
		transition-duration: 120ms;
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-masthead__burger-bar {
			transition: none;
		}
	}

	.rt-masthead__icon:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-masthead__mbar--searching {
		grid-template-columns: 2.75rem minmax(0, 1fr);
		column-gap: 0.25rem;
		padding-inline: 0.5rem 0.75rem;
	}

	.rt-masthead__msearch {
		position: relative;
		min-width: 0;
		color: var(--rt-ink);
		animation: rt-masthead-search-in 240ms ease-out;
	}

	.rt-masthead__msearch input {
		display: block;
		width: 100%;
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 2.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		font: inherit;
		font-size: max(1rem, var(--rt-body-size));
		color: var(--rt-ink);
		text-overflow: ellipsis;
		appearance: none;
	}

	.rt-masthead__msearch input::placeholder {
		color: var(--rt-ink-2);
	}

	.rt-masthead__msearch input:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__clear {
		position: absolute;
		top: 0;
		right: 0;
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		cursor: pointer;
	}

	.rt-masthead__clear span {
		width: 1.5rem;
		height: 1.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
		color: var(--rt-paper);
	}

	.rt-masthead__clear:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	@keyframes rt-masthead-search-in {
		from {
			opacity: 0;
			transform: translateX(1.5rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-masthead__msearch {
			animation: none;
		}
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

	.rt-masthead__maudio {
		display: flex;
	}

	.rt-masthead__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media (min-width: 768px) and (max-width: 1199px) {
		.rt-masthead__top {
			gap: 0.75rem;
		}

		.rt-masthead__search {
			margin: 0;
			max-width: none;
		}
	}

	@media (max-width: 767px) {
		.rt-masthead__row {
			padding: 0 1rem;
		}

		.rt-masthead__top {
			height: 3.5rem;
		}

		.rt-masthead__search input {
			height: 2.5rem;
		}

		.rt-masthead__search kbd,
		.rt-masthead__top :global(.rt-meter) {
			display: none;
		}
	}
</style>
