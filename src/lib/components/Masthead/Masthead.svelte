<script>
	import Logo from '../Logo/Logo.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import LiveRoom from '../LiveRoom/LiveRoom.svelte';
	import Ticker from '../Ticker/Ticker.svelte';
	import Pager from '../Pager/Pager.svelte';
	import MastheadAccount from './MastheadAccount.svelte';
	import { measureTabs, slideTabs } from './tabMotion.js';
	import { untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { fly, slide } from 'svelte/transition';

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
		squadInvites = 0,
		market = '',
		live = null,
		tickers = [],
		paged = false,
		banner = '',
		bannerLink = null,
		search = null,
		profile = null,
		moreLinks = [],
		menu,
		audio,
		sectionsEnd,
		searchEnd,
		onsection,
		onmenu,
		onrail,
		onsearchopen,
		onsignin,
		onsubscribe,
		onmarket,
		onmarkets,
		onprofile,
		onsettings,
		onsignout,
		onsaved,
		onalerts,
		onsquad
	} = $props();

	let strip = $state();
	let mscroll = $state();
	let sectionsNav = $state();
	let tabsBefore = null;
	let settled = false;
	let moreOpen = $state(false);
	let bannerClosed = $state(false);
	let bannerGone = $state(false);
	let moreRoot = $state();
	let moreTrigger = $state();

	function onMoreKeydown(event) {
		if (event.key === 'Escape' && moreOpen) {
			moreOpen = false;
			moreTrigger?.focus();
			return;
		}
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		if (!moreOpen) {
			moreOpen = true;
			return;
		}
		const entries = [...moreRoot.querySelectorAll('[role="menuitem"]')];
		const at = entries.indexOf(document.activeElement);
		const next =
			event.key === 'ArrowDown' ? Math.min(entries.length - 1, at + 1) : Math.max(0, at - 1);
		entries[next]?.focus();
	}

	function onMoreFocusout(event) {
		if (!moreRoot.contains(event.relatedTarget)) moreOpen = false;
	}

	const phoneSections = $derived(sections.filter((section) => !section.menu));

	$effect.pre(() => {
		active;
		tabsBefore = untrack(() => measureTabs(mscroll ?? sectionsNav));
	});

	$effect(() => {
		active;
		const nav = mscroll ?? sectionsNav;
		const still = prefersReducedMotion.current;
		if (!still) slideTabs(nav, tabsBefore);
		tabsBefore = null;
		const current = mscroll?.querySelector('[aria-current="page"]');
		if (current) {
			mscroll.scrollTo({
				left: current.offsetLeft - (mscroll.clientWidth - current.offsetWidth) / 2,
				behavior: settled && !still ? 'smooth' : 'instant'
			});
		}
		settled = true;
	});

	function page(direction) {
		strip?.scrollBy({ left: direction * strip.clientWidth * 0.8, behavior: 'smooth' });
	}

	function openSearch(event) {
		event?.currentTarget?.blur?.();
		onsearchopen?.();
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (e.key === 'Escape' && menuOpen) onmenu?.();
	}}
	onclick={(e) => {
		if (moreOpen && moreRoot && !moreRoot.contains(e.target)) moreOpen = false;
	}}
/>

{#snippet lockup(size)}
	<a href="/" class="rt-masthead__lockup rt-masthead__lockup--{size}" aria-label="realtalk home">
		<Logo kind="lockup" tone="ink" size={24} animated />
	</a>
{/snippet}

{#snippet tabFace(section)}
	{#if section.icon && section.id === active}
		<span class="rt-masthead__tab-icon" data-tab-icon>
			<Icon name={section.icon} size={16} weight="fill" />
		</span>
	{/if}
	<span class="rt-masthead__tab-label" data-tab-label>{section.label}</span>
	{#if section.id === active}<span class="rt-masthead__tab-line" data-tab-line></span>{/if}
{/snippet}

{#snippet bannerRow()}
	{#if banner && !bannerClosed}
		<div
			class="rt-masthead__banner-wrap"
			transition:slide={{ duration: 260 }}
			onoutroend={() => (bannerGone = true)}
		>
			<p class="rt-masthead__banner" role="status">
				{banner}
				{#if bannerLink}<a class="rt-masthead__banner-link" href={bannerLink.href}>{bannerLink.label}</a>{/if}
			</p>
			<button
				type="button"
				class="rt-masthead__banner-close"
				aria-label="Close banner"
				onclick={() => (bannerClosed = true)}
			>
				<Icon name="x" size={12} />
			</button>
		</div>
	{/if}
{/snippet}

{#if variant === 'mobile'}
	<header class="rt-masthead rt-masthead--mobile" class:rt-masthead--bannered={banner && !bannerGone}>
		{@render bannerRow()}
		<div class="rt-masthead__mbar">
			{@render lockup('mobile')}
			<div class="rt-masthead__mactions">
				{#if onrail}
					<button
						type="button"
						class="rt-masthead__maction"
						aria-label="Menu"
						onclick={() => onrail()}
					>
						<Icon name="menu" size={20} />
					</button>
				{/if}
				{#if search}
					<a
						class="rt-masthead__maction"
						href={search.href}
						aria-label="Search"
						aria-current={search.current ? 'page' : undefined}
					>
						<Icon name="search" size={20} />
					</a>
				{/if}
				{#if profile}
					<a
						class="rt-masthead__maction"
						href={profile.href}
						aria-label="Your profile"
						aria-current={profile.current ? 'page' : undefined}
					>
						{#if profile.signedIn}
							<Avatar src={profile.avatar} seed={profile.seed} size={32} />
						{:else}
							<Icon name="account" size={20} />
						{/if}
					</a>
				{/if}
			</div>
		</div>
		<nav class="rt-masthead__mnav" aria-label="Sections">
			<div class="rt-masthead__mscroll" bind:this={mscroll}>
				{#each phoneSections as s (s.id)}
					<button
						type="button"
						class="rt-masthead__mlink"
						data-tab
						aria-current={s.id === active ? 'page' : undefined}
						onclick={() => onsection?.(s.id)}
					>
						{@render tabFace(s)}
					</button>
				{/each}
				{#if onmenu}
					<button
						type="button"
						class="rt-masthead__mlink"
						class:rt-masthead__mlink--open={menuOpen}
						aria-expanded={menuOpen}
						onclick={() => onmenu()}
					>
						More
					</button>
				{/if}
			</div>
		</nav>
		{#if live || tickers.length || audio}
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
	<header class="rt-masthead rt-masthead--desktop" class:rt-masthead--bannered={banner && !bannerGone}>
		{@render bannerRow()}
		<div class="rt-masthead__sheet">
		<div class="rt-masthead__bar">
		<div class="rt-masthead__row rt-masthead__top">
			{@render lockup('desktop')}
			<form
				class="rt-masthead__search"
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
			<div class="rt-masthead__end">
			{#if searchEnd}<div class="rt-masthead__search-end">{@render searchEnd()}</div>{/if}
			<MastheadAccount
				{account}
				{freeLeft}
				{avatar}
				{avatarSeed}
				{alerts}
				{squadInvites}
				{onsignin}
				{onsubscribe}
				{onprofile}
				{onsettings}
				{onsignout}
				{onsaved}
				{onalerts}
				{onsquad}
			/>
			{#if moreLinks.length}
				<div class="rt-masthead__more" bind:this={moreRoot} onfocusout={onMoreFocusout}>
					<button
						bind:this={moreTrigger}
						type="button"
						class="rt-masthead__more-trigger"
						class:rt-masthead__more-trigger--open={moreOpen}
						aria-label="More"
						aria-haspopup="menu"
						aria-expanded={moreOpen}
						onkeydown={onMoreKeydown}
						onclick={() => (moreOpen = !moreOpen)}
					>
						<Icon name="menu" size={20} />
					</button>
					{#if moreOpen}
						<ul
							class="rt-masthead__more-list"
							role="menu"
							aria-label="More"
							transition:fly={{ y: -8, duration: 160 }}
							onkeydown={onMoreKeydown}
						>
							{#each moreLinks as link (link.href)}
								<li role="none">
									<a
										role="menuitem"
										class="rt-masthead__more-item"
										href={link.href}
										onclick={() => (moreOpen = false)}
									>
										{link.label}
									</a>
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
			</div>
		</div>
		</div>

		{#if live}
			<div class="rt-masthead__row rt-masthead__live"><LiveRoom {...live} full /></div>
		{/if}

		<nav
			class="rt-masthead__row rt-masthead__sections"
			aria-label="Sections"
			bind:this={sectionsNav}
		>
			{#each sections as s (s.id)}
				<button
					type="button"
					class="rt-masthead__section"
					data-tab
					class:rt-masthead__section--active={s.id === active || (s.menu && menuOpen)}
					aria-current={s.id === active ? 'page' : undefined}
					aria-expanded={s.menu ? menuOpen : undefined}
					onclick={() => (s.menu ? onmenu?.() : onsection?.(s.id))}
				>
					{@render tabFace(s)}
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
		</div>
	</header>
{/if}

<style>
	.rt-masthead {
		position: relative;
		background: var(--rt-screen);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-masthead--desktop {
		z-index: var(--rt-z-sticky);
		box-shadow: 0 1px 0 var(--rt-line);
	}

	.rt-masthead__row {
		padding: 0 var(--rt-frame-inset);
		box-sizing: border-box;
		display: flex;
		align-items: center;
	}

	.rt-masthead__sheet {
		position: relative;
		background: var(--rt-screen);
	}

	.rt-masthead--bannered .rt-masthead__sheet {
		border-radius: var(--rt-radius-squircle-24) var(--rt-radius-squircle-24) 0 0;
	}

	.rt-masthead__bar {
		color: var(--rt-ink);
	}

	.rt-masthead__top {
		padding: var(--rt-space-4) var(--rt-frame-inset) var(--rt-space-2);
		gap: var(--rt-space-5);
	}

	.rt-masthead__top {
		display: grid;
		grid-template-columns: 1fr minmax(0, 35rem) 1fr;
	}

	.rt-masthead__top > .rt-masthead__lockup {
		justify-self: start;
	}

	.rt-masthead__end {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--rt-space-5);
		min-width: 0;
	}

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
		min-width: 0;
	}

	.rt-masthead__search-end {
		flex: none;
		display: flex;
		align-items: center;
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
		padding: 0 4rem 0 var(--rt-space-7);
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
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}

	.rt-masthead__more {
		position: relative;
		flex: none;
		display: flex;
		margin-left: calc(var(--rt-space-2) * -1);
	}

	.rt-masthead__more-trigger {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-masthead__more-trigger:hover,
	.rt-masthead__more-trigger--open {
		background: var(--rt-wash);
	}

	.rt-masthead__more-trigger:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__more-list {
		position: absolute;
		z-index: var(--rt-z-menu);
		top: calc(100% + 0.75rem);
		right: 0;
		min-width: 11rem;
		margin: 0;
		padding: 0.25rem;
		list-style: none;
		background: var(--rt-paper);
		color: var(--rt-ink);
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-masthead__more-item {
		height: 2.25rem;
		padding: 0 var(--rt-space-3);
		border-radius: 0.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		corner-shape: var(--rt-corner-shape);
		display: flex;
		align-items: center;
		color: inherit;
		text-decoration: none;
	}

	.rt-masthead__more-item:hover,
	.rt-masthead__more-item:focus-visible {
		outline: none;
		background: var(--rt-wash);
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
		transition: opacity var(--rt-motion-press) ease-out;
	}

	@media (hover: hover) {
		.rt-masthead__section:hover {
			color: var(--rt-ink);
		}
	}

	@media (hover: hover) {
		.rt-masthead__section:hover::before {
			opacity: 1;
		}
	}

	.rt-masthead__section--active {
		color: var(--rt-ink);
	}

	.rt-masthead__tab-icon {
		display: flex;
	}

	.rt-masthead__tab-label {
		display: block;
	}

	.rt-masthead__tab-line {
		position: absolute;
		inset: auto 0 0;
		height: 2px;
		background: var(--rt-ink);
		transform-origin: left;
		pointer-events: none;
	}

	.rt-masthead__sections {
		height: 3.25rem;
		padding: 0 calc(var(--rt-frame-inset) - var(--rt-space-3));
		align-items: stretch;
		gap: 0.25rem;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-masthead__caret {
		display: flex;
		transition: transform var(--rt-motion-press) ease-out;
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
		width: min(22rem, 40%);
		margin-left: auto;
	}
	.rt-masthead__sections-end :global(.rt-audio-pill-wrap) {
		width: 100%;
	}

	.rt-masthead__market {
		margin-left: auto;
		gap: var(--rt-space-2);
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
		top: 7.5rem;
		z-index: var(--rt-z-menu);
	}
	.rt-masthead__menu--under-live {
		top: 11.25rem;
	}

	.rt-masthead__menu-inner {
		padding: 0 var(--rt-gutter);
		box-sizing: border-box;
	}

	.rt-masthead--mobile {
		background: transparent;
	}

	.rt-masthead--bannered {
		background: var(--rt-cta);
	}

	.rt-masthead__banner-link {
		margin-left: var(--rt-space-2);
		color: inherit;
		font-weight: 600;
		text-decoration: underline;
	}

	.rt-masthead__banner-wrap {
		position: relative;
	}

	.rt-masthead__banner-close {
		position: absolute;
		top: 50%;
		right: var(--rt-space-3);
		translate: 0 -50%;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--rt-on-cta) 20%, transparent);
		color: var(--rt-on-cta);
		cursor: pointer;
		transition: background-color var(--rt-motion-press) ease-out;
	}

	@media (hover: hover) {
		.rt-masthead__banner-close:hover {
			background: color-mix(in srgb, var(--rt-on-cta) 32%, transparent);
		}
	}

	.rt-masthead__banner-close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__banner {
		margin: 0;
		padding: calc(env(safe-area-inset-top, 0px) + var(--rt-space-3)) var(--rt-space-8)
			var(--rt-space-3);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		text-align: center;
	}

	.rt-masthead__mbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 2rem;
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-3);
		border-radius: var(--rt-radius-squircle-24) var(--rt-radius-squircle-24) 0 0;
		background: var(--rt-screen);
		color: var(--rt-ink);
	}

	.rt-masthead__mactions {
		flex: none;
		display: flex;
		gap: var(--rt-space-3);
	}

	.rt-masthead__maction {
		position: relative;
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		padding: 0;
		border: 0;
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-decoration: none;
		-webkit-tap-highlight-color: transparent;
	}

	.rt-masthead__maction::after {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}

	.rt-masthead__maction[aria-current='page'] {
		box-shadow:
			0 0 0 2px var(--rt-screen),
			0 0 0 4px var(--rt-ink);
	}

	.rt-masthead__maction:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-masthead__mnav {
		background: var(--rt-screen);
		box-shadow:
			0 -1px 0 var(--rt-screen),
			0 1px 0 var(--rt-line);
	}

	.rt-masthead__mscroll {
		position: relative;
		display: flex;
		gap: var(--rt-space-5);
		padding: 0 var(--rt-space-6) 0 var(--rt-gutter);
		overflow-x: auto;
		scrollbar-width: none;
		mask-image: linear-gradient(to right, black calc(100% - var(--rt-space-6)), transparent);
	}

	.rt-masthead__mscroll::-webkit-scrollbar {
		display: none;
	}

	.rt-masthead__mlink {
		position: relative;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-body-size);
		font-weight: 600;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	.rt-masthead__mlink[aria-current='page'],
	.rt-masthead__mlink--open {
		color: var(--rt-ink);
	}

	.rt-masthead__mlink:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-masthead__mstrip {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: var(--rt-space-3) var(--rt-gutter);
	}

	.rt-masthead__mrow {
		display: flex;
		gap: var(--rt-space-2);
		margin: 0 calc(-1 * var(--rt-gutter));
		padding: 0 var(--rt-gutter);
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

	@media (min-width: 768px) and (max-width: 1023px) {
		.rt-masthead__top {
			grid-template-columns: auto minmax(0, 1fr) auto;
		}
	}

	@media (max-width: 767px) {
		.rt-masthead__search input {
			height: 2.5rem;
		}

		.rt-masthead__search kbd,
		.rt-masthead__top :global(.rt-meter) {
			display: none;
		}
	}
</style>
