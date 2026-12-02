<script>
	import { flushSync } from 'svelte';
	import Logo from '../Logo/Logo.svelte';
	import Icon from '../Icon/Icon.svelte';
	import LiveRoom from '../LiveRoom/LiveRoom.svelte';
	import Ticker from '../Ticker/Ticker.svelte';
	import Pager from '../Pager/Pager.svelte';
	import MastheadAccount from './MastheadAccount.svelte';

	let {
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

	const PHONE = '(max-width: 767px)';

	let strip = $state();
	let field = $state();
	let searchToggle = $state();
	let height = $state(0);

	$effect(() => {
		if (searching && matchMedia(PHONE).matches) field?.focus({ preventScroll: true });
	});

	function page(direction) {
		strip?.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: 'smooth' });
	}

	function openSearch(event) {
		if (searching) return;
		event?.currentTarget?.blur?.();
		onsearchopen?.();
	}

	function openPhoneSearch() {
		flushSync(() => onsearchopen?.());
	}

	function closePhoneSearch() {
		flushSync(() => onsearchclose?.());
		searchToggle?.focus({ preventScroll: true });
	}

	function clearQuery() {
		query = '';
		field?.focus({ preventScroll: true });
	}

	function submit(event) {
		event.preventDefault();
		if (searching) field?.blur();
		else openSearch();
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && menuOpen) onmenu?.();
	}}
/>

<header
	class="rt-masthead"
	class:rt-masthead--searching={searching}
	bind:clientHeight={height}
	style:--rt-masthead-height="{height}px"
>
	<div class="rt-masthead__bar">
		<div class="rt-masthead__row rt-masthead__top">
			<button
				type="button"
				class="rt-masthead__icon rt-masthead__back"
				aria-label="Close search"
				onclick={closePhoneSearch}
			>
				<Icon name="chevron-left" size={22} />
			</button>
			<button
				type="button"
				class="rt-masthead__icon rt-masthead__menu-toggle"
				aria-label="Menu"
				aria-expanded={menuOpen}
				onclick={() => onmenu?.()}
			>
				<Icon name="menu" size={22} />
			</button>
			<a href="/" class="rt-masthead__lockup" aria-label="realtalk home">
				<Logo kind="lockup" tone="ink" size={24} animated />
			</a>
			<form class="rt-masthead__search" data-theme="light" role="search" onsubmit={submit}>
				<label for="rt-masthead-q" class="rt-masthead__sr">Search</label>
				<span class="rt-masthead__search-icon"><Icon name="search" size={18} /></span>
				<input
					id="rt-masthead-q"
					bind:this={field}
					bind:value={query}
					type="text"
					aria-controls="rt-search-hits"
					enterkeyhint="search"
					autocomplete="off"
					spellcheck="false"
					placeholder={searchPlaceholder}
					onfocus={openSearch}
				/>
				{#if query}
					<button
						type="button"
						class="rt-masthead__clear"
						aria-label="Clear search"
						onclick={clearQuery}
					>
						<span><Icon name="x" size={14} stroke={3} /></span>
					</button>
				{:else}
					<kbd aria-hidden="true">⌘K</kbd>
				{/if}
			</form>
			<button
				bind:this={searchToggle}
				type="button"
				class="rt-masthead__icon rt-masthead__search-toggle"
				aria-label="Search"
				onclick={openPhoneSearch}
			>
				<Icon name="search" size={22} />
			</button>
			<div class="rt-masthead__account">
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
	</div>

	{#if live}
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
			</div>
		</div>
	{/if}

	{#if menuOpen && menu}
		<div class="rt-masthead__menu" class:rt-masthead__menu--under-live={live}>
			<div class="rt-masthead__menu-inner">{@render menu()}</div>
		</div>
	{/if}
</header>

<style>
	.rt-masthead {
		position: relative;
		z-index: 20;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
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

	.rt-masthead__lockup {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--rt-on-cta);
		text-decoration: none;
	}

	.rt-masthead__lockup:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__bar :global(.rt-logo--lockup.rt-logo--ink),
	.rt-masthead__bar :global(.rt-logo__word) {
		color: var(--rt-on-cta);
	}

	.rt-masthead__search {
		position: relative;
		flex: 1;
		min-width: 0;
		max-width: 35rem;
		margin: 0 auto;
		color: var(--rt-ink);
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
		display: block;
		width: 100%;
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 4rem 0 2.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		font: inherit;
		font-size: max(1rem, var(--rt-body-size));
		color: var(--rt-ink);
		text-overflow: ellipsis;
		white-space: nowrap;
		overflow: hidden;
		appearance: none;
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

	.rt-masthead__icon {
		display: none;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-on-cta);
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-masthead__icon:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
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

	.rt-masthead__market {
		margin-left: auto;
		gap: 0.375rem;
	}

	.rt-masthead__strip-wrap {
		border-top: 1px solid var(--rt-line);
	}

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

	.rt-masthead__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-masthead__section::before,
		.rt-masthead__caret {
			transition: none;
		}
	}

	@media (min-width: 768px) and (max-width: 1199px) {
		.rt-masthead__top {
			gap: 0.75rem;
		}

		.rt-masthead__search {
			margin: 0;
		}
	}

	@media (max-width: 767px) {
		.rt-masthead__top {
			display: grid;
			grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem;
			align-items: center;
			gap: 0;
			height: 3.75rem;
			padding: 0 0.75rem;
		}

		.rt-masthead__icon {
			display: flex;
		}

		.rt-masthead__back,
		.rt-masthead__search,
		.rt-masthead__account,
		.rt-masthead__sections,
		.rt-masthead__markets {
			display: none;
		}

		.rt-masthead__lockup {
			justify-self: center;
		}

		.rt-masthead__search {
			max-width: none;
		}

		.rt-masthead__search input {
			padding: 0 2.75rem;
		}

		.rt-masthead__search kbd {
			display: none;
		}

		.rt-masthead__live {
			height: auto;
			padding: 0 1rem 1rem;
			margin-top: 1rem;
		}

		.rt-masthead__strip {
			padding: 0 1rem;
		}

		.rt-masthead--searching .rt-masthead__top {
			grid-template-columns: 2.75rem minmax(0, 1fr);
			column-gap: 0.25rem;
			padding-inline: 0.5rem 0.75rem;
		}

		.rt-masthead--searching .rt-masthead__back {
			display: flex;
		}

		.rt-masthead--searching .rt-masthead__search {
			display: block;
			animation: rt-masthead-search-in 240ms ease-out;
		}

		.rt-masthead--searching .rt-masthead__menu-toggle,
		.rt-masthead--searching .rt-masthead__search-toggle,
		.rt-masthead--searching .rt-masthead__lockup,
		.rt-masthead--searching .rt-masthead__live,
		.rt-masthead--searching .rt-masthead__strip-wrap {
			display: none;
		}

		.rt-masthead__menu,
		.rt-masthead__menu--under-live {
			top: 100%;
			background: var(--rt-paper);
			box-shadow: inset 0 -1px 0 var(--rt-line);
			animation: rt-masthead-menu-in 160ms ease-out;
		}

		.rt-masthead__menu-inner {
			max-height: calc(100dvh - var(--rt-masthead-height));
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 0 0 calc(6rem + env(safe-area-inset-bottom, 0px));
		}
	}

	@keyframes rt-masthead-search-in {
		from {
			opacity: 0;
			transform: translateX(1.5rem);
		}
	}

	@keyframes rt-masthead-menu-in {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-masthead--searching .rt-masthead__search,
		.rt-masthead__menu {
			animation: none;
		}
	}
</style>
