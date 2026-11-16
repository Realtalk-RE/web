<script>
	/**
	 * The site's header: the design system's Masthead, wired to this app — routes, Clerk sign-in
	 * state, and the live room. Desktop gets the full masthead with every section and the Menu
	 * dropdown (NewsMenu, canvas N2 — as drawn on the Analyze boards N4a/N4b); mobile gets the
	 * N6 bar (the bottom TabBar in the layout carries navigation there).
	 *
	 * Live is not a section. The live pill shows only while the channel is live on YouTube and
	 * opens the stream in a new tab; on desktop it sits between the search row and the sections. No tickers or market picker yet — there's no
	 * market-data API to source them from (rule 03: every number has a source).
	 */
	import { useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	const ctx = useClerkContext();

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'news', label: 'News', href: '/' },
		{ id: 'map', label: 'Map', href: '/map' },
		{ id: 'analyze', label: 'Analyze', href: '/analyze' },
		{ id: 'forums', label: 'Forums', href: '/forums' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' }
	];

	const active = $derived.by(() => {
		const path = page.url.pathname;
		if (path === '/' || path.startsWith('/news') || path.startsWith('/topics/')) return 'news';
		return sections.find((s) => s.href && s.href !== '/' && path.startsWith(s.href))?.id ?? '';
	});

	// The N2 menu. Properties open the map filtered to them, markets open their market page
	// (which links on to the filtered map); only calculators that
	// have a page are listed.
	const newsMenu = {
		tiles: [
			{ icon: 'today', name: 'News brief', note: 'Today’s market news', href: '/' },
			{ icon: 'map', name: 'Map', note: 'Every home, every layer', href: '/map' },
			{ icon: 'calculator', name: 'Calculators', note: 'Run any deal', href: '/analyze' },
			{ icon: 'reply', name: 'Forums', note: 'Ask people doing it', href: '/forums' },
			{ icon: 'podcasts', name: 'Podcasts', note: 'Deals, out loud', href: '/podcasts' },
			{ icon: 'home', name: 'Get started', note: 'Never bought a rental?', href: '/start' },
			{ icon: 'scale', name: 'Compare markets', note: 'Two cities, side by side', href: '/map?compare=AUS' },
			{ icon: 'briefcase', name: 'My rentals', note: 'Doors and monthly books', href: '/rentals' },
			{ icon: 'poll', name: 'Would you buy this?', note: 'Vote on real deals', href: '/polls' },
			{ icon: 'verify', name: 'How we check', note: 'Badges earned by proof', href: '/trust' },
			{ icon: 'star', name: 'Manager reviews', note: 'From verified owners', href: '/managers' },
			{ icon: 'receipt', name: 'What did you pay?', note: 'Real prices by zip', href: '/prices' }
		],
		properties: [
			['single-family', 'Single-family'],
			['multifamily', 'Multifamily'],
			['duplex', 'Duplexes'],
			['short-term', 'Short-term rentals'],
			['fixer', 'Fixers'],
			['land', 'Land'],
			['commercial', 'Commercial']
		].map(([type, label]) => ({ label, href: `/map?type=${type}` })),
		markets: [
			{ code: 'PHX', name: 'Phoenix' },
			{ code: 'AUS', name: 'Austin' },
			{ code: 'DFW', name: 'Dallas–Fort Worth' },
			{ code: 'IND', name: 'Indianapolis' },
			{ code: 'LAS', name: 'Las Vegas' },
			{ name: 'All markets' }
		].map((m) => ({ ...m, href: m.code ? `/markets/${m.code}` : '/map' })),
		calculators: [
			{
				id: 'cash-flow',
				name: 'Cash flow',
				note: 'What’s left after every bill',
				href: '/analyze/cash-flow'
			}
		]
	};

	// Desktop drops the tile row — the sections row right above it already lists those places.
	// The phone sheet keeps it: Forums isn't in the tab bar.
	const { tiles, ...menuColumns } = newsMenu;

	let menuOpen = $state(false);
	let sheetOpen = $state(false);
	afterNavigate(() => {
		menuOpen = false;
		sheetOpen = false;
	});

	// Signed in: Subscribe + avatar. Membership status isn't exposed to the client yet, so a
	// subscriber still sees Subscribe (it leads to /membership, which shows their plan).
	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');

	// The live banner shows only while the channel is actually live on YouTube
	// (GET /api/v1/live, checked by the server at most once a minute). Re-asked every minute so
	// it appears when a stream starts and disappears when it ends, without a reload.
	let live = $state(null);
	const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
	function initialsOf(name) {
		return name
			.split(/\s+/)
			.filter(Boolean)
			.map((w) => w[0])
			.join('')
			.slice(0, 2)
			.toUpperCase();
	}
	async function checkLive() {
		try {
			const res = await fetch('/api/v1/live');
			const status = res.ok ? await res.json() : null;
			live = status?.live
				? {
						host: status.channel || 'RealTalk',
						initials: initialsOf(status.channel || 'RealTalk'),
						avatars: [],
						count: status.viewers ? compact.format(status.viewers) : '',
						title: status.title,
						href: status.url,
						external: true
					}
				: null;
		} catch {
			live = null;
		}
	}
	$effect(() => {
		checkLive();
		const timer = setInterval(checkLive, 60_000);
		return () => clearInterval(timer);
	});

	let header = $state();
</script>

<svelte:window
	onclick={(e) => {
		if (menuOpen && header && !header.contains(e.target)) menuOpen = false;
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape' && sheetOpen) sheetOpen = false;
	}}
/>

<!-- Both variants render; CSS picks one by width, so the server-rendered page never flashes
     the wrong bar before hydration. -->
<div class="site-header site-header--desktop" bind:this={header}>
	<Masthead
		variant="desktop"
		{sections}
		{active}
		{account}
		freeLeft={null}
		avatar={ctx.user?.imageUrl ?? ''}
		{live}
		{menuOpen}
		onmenu={() => (menuOpen = !menuOpen)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto('/auth')}
		onsubscribe={() => goto('/membership')}
		onaccount={() => goto('/me')}
	>
		{#snippet menu()}<NewsMenu {...menuColumns} onaction={() => goto('/analyze')} />{/snippet}
	</Masthead>
</div>
<div class="site-header site-header--mobile">
	<Masthead
		variant="mobile"
		{live}
		menuOpen={sheetOpen}
		onmenu={() => (sheetOpen = !sheetOpen)}
		onsearch={() => {}}
	/>
</div>

<!-- The phone menu: the same NewsMenu, stacked to the sheet's width, under a close bar. -->
{#if sheetOpen}
	<div class="site-header__scrim" aria-hidden="true" onclick={() => (sheetOpen = false)}></div>
	<div class="site-header__sheet" role="dialog" aria-modal="true" aria-label="Menu">
		<div class="site-header__sheet-bar">
			<h2>Menu</h2>
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Close menu"
				onclick={() => (sheetOpen = false)}
			>
				<Icon name="x" size={22} />
			</Button>
		</div>
		<NewsMenu {tiles} {...menuColumns} onaction={() => goto('/analyze')} />
	</div>
{/if}

<style>
	.site-header--mobile {
		display: none;
	}

	.site-header__scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: var(--rt-ink);
		opacity: 0.4;
	}

	.site-header__sheet {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		top: 2rem;
		z-index: 41;
		overflow-y: auto;
		overscroll-behavior: contain;
		box-sizing: border-box;
		padding: 0.5rem 0.75rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		animation: site-header-up 220ms ease-out;
	}

	@keyframes site-header-up {
		from {
			transform: translateY(100%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header__sheet {
			animation: none;
		}
	}

	.site-header__sheet-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 0 0.5rem 0.75rem;
	}

	.site-header__sheet-bar h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}

	@media (max-width: 767px) {
		.site-header--desktop {
			display: none;
		}
		.site-header--mobile {
			display: block;
		}
	}
</style>
