<script>
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';
	import { clampScroll, nextScrollHide } from '#lib/scrollHide.js';
	import { getProfile, adoptAccountPhoto, accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';
	import BriefPill from '#lib/brief/BriefPill.svelte';
	import { registerSlot } from '#lib/brief/dock.svelte.js';
	import { brief, setLive } from '#lib/brief/player.svelte.js';
	import { calcFocus, quietBrief } from '#lib/calcFocus.svelte.js';

	const ctx = useClerkContext();

	const sections = [
		{ id: 'feed', label: 'Feed', href: '/' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' },
		{ id: 'map', label: 'Map', href: '/map' },
		{ id: 'analyze', label: 'Analyze', href: '/analyze' },
		{ id: 'doors', label: 'My doors', href: '/portfolio' },
		{ id: 'learn', label: 'Learn', href: '/learn' }
	];

	const active = $derived.by(() => {
		const path = page.url.pathname;
		if (path === '/' || /^\/(news|topics)(\/|$)/.test(path)) return 'feed';
		if (path.startsWith('/doors')) return 'doors';
		return sections.find((s) => s.href && s.href !== '/' && path.startsWith(s.href))?.id ?? '';
	});

	const tabBarSections = ['feed', 'analyze'];
	const mobileSections = sections.filter((section) => !tabBarSections.includes(section.id));

	const hasBrief = $derived(brief.available && !brief.dismissed && !quietBrief(page.url.pathname));
	const showBriefRow = $derived(hasBrief);
	let briefRowMounted = $state(false);

	$effect(() => {
		if (hasBrief) {
			briefRowMounted = true;
			return;
		}
		const timer = setTimeout(() => (briefRowMounted = false), 340);
		return () => clearTimeout(timer);
	});

	const moreLinks = $derived([
		{ label: 'Free guides', href: '/guides' },
		{ label: 'Mentorship', href: '/mentorship' },
		{ label: 'How we check', href: '/trust' },
		...(BETA ? [{ label: 'Send feedback', href: feedbackHref(page.url.pathname) }] : []),
		{ label: 'Terms & conditions', href: '/terms' },
		{ label: 'Privacy', href: '/privacy' }
	]);

	let searchOpen = $state(false);
	let searchQuery = $state('');

	let hidden = $state(false);
	let scrollAnchor = 0;
	const onCalculator = $derived(/^\/analyze\/[^/]+/.test(page.url.pathname));

	function trackScroll() {
		const maxY = document.documentElement.scrollHeight - window.innerHeight;
		const y = clampScroll(window.scrollY, maxY);
		({ anchor: scrollAnchor, hidden } = nextScrollHide({ anchor: scrollAnchor, hidden }, y));
	}

	$effect(() => {
		window.addEventListener('scroll', trackScroll, { passive: true });
		return () => window.removeEventListener('scroll', trackScroll);
	});

	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');
	const userId = $derived(ctx.auth?.userId);
	let membership = $state(null);

	$effect(() => {
		const id = userId;
		if (!ctx.isLoaded || !id) return;
		loadPlan().then(
			(plan) => (membership = { userId: id, subscribed: hasOpenPlan(plan) }),
			() => {}
		);
	});

	const subscribeState = $derived.by(() => {
		if (!ctx.isLoaded) return 'unknown';
		if (!userId) return 'offered';
		if (membership?.userId !== userId) return 'unknown';
		return membership.subscribed ? 'member' : 'offered';
	});

	$effect(() => {
		if (ctx.auth?.userId && !me.handle) getProfile().catch(() => {});
	});

	let photoAdoptedFor = '';
	$effect(() => {
		const user = ctx.user;
		if (!accountPhoto(user) || photoAdoptedFor === user.id) return;
		photoAdoptedFor = user.id;
		adoptAccountPhoto(user).catch(() => {});
	});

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
						href: '/live',
						external: false
					}
				: null;
			setLive(status);
		} catch {
			live = null;
			setLive(null);
		}
	}
	$effect(() => {
		checkLive();
		const timer = setInterval(checkLive, 60_000);
		return () => clearInterval(timer);
	});

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}
</script>

<div
	class="site-header site-header--desktop"
	class:site-header--hidden={hidden && !onCalculator}
	class:site-header--member={subscribeState === 'member'}
	class:site-header--plan-unknown={subscribeState === 'unknown'}
>
	<Masthead
		variant="desktop"
		banner={BETA ? 'Every feature is free while we test.' : ''}
		bannerLink={BETA ? { label: 'Send feedback', href: feedbackHref(page.url.pathname) } : null}
		{sections}
		{active}
		{account}
		freeLeft={null}
		avatar={me.avatarUrl || accountPhoto(ctx.user)}
		avatarSeed={me.handle || (ctx.auth?.userId ?? '')}
		{live}
		{moreLinks}
		onsearchopen={() => (searchOpen = true)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto(signInHref())}
		onsubscribe={() => (BETA ? goto(ctx.auth?.userId ? '/beta' : signInHref()) : openPlans())}
		onprofile={() => goto('/me/profile')}
		onsettings={() => goto('/me/settings/account')}
		onsignout={signOut}
	>
		{#snippet sectionsEnd()}<div class="site-header__slot" use:registerSlot></div>{/snippet}
	</Masthead>
</div>
<div class="site-header site-header--mobile" class:site-header--hidden={hidden || calcFocus.active}>
	<div class="site-header__bar">
		<Masthead
			variant="mobile"
			banner={BETA ? 'Beta: every feature is free while we test.' : ''}
			sections={mobileSections}
			{active}
			{live}
			onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		/>
	</div>
	{#if briefRowMounted || hasBrief}
		<div
			class="site-header__brief"
			class:site-header__brief--open={showBriefRow}
			inert={!showBriefRow}
		>
			<div class="site-header__brief-clip">
				<div class="site-header__brief-pad"><BriefPill /></div>
			</div>
		</div>
	{/if}
</div>

<SiteSearch bind:open={searchOpen} bind:query={searchQuery} />

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 30;
		transition: transform 220ms ease-out;
	}

	.site-header:has(:global(.rt-masthead__more-list)) {
		z-index: 46;
	}

	.site-header--hidden {
		transform: translateY(-100%);
	}

	.site-header--plan-unknown :global(.rt-masthead-account .rt-button--primary) {
		visibility: hidden;
	}

	.site-header--member :global(.rt-masthead-account .rt-button--primary) {
		display: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header {
			transition: none;
		}
	}

	.site-header--mobile {
		display: none;
	}

	.site-header__brief {
		display: grid;
		grid-template-rows: 0fr;
		background: var(--rt-paper);
		transition: grid-template-rows 320ms var(--rt-motion-ease-out);
	}
	.site-header__brief--open {
		grid-template-rows: 1fr;
		animation: site-header-expand 320ms var(--rt-motion-ease-out);
	}
	.site-header__brief-clip {
		min-height: 0;
		overflow: hidden;
	}
	.site-header__brief-pad {
		box-sizing: border-box;
		padding: var(--rt-space-2) var(--rt-gutter);
	}
	.site-header__slot {
		width: 100%;
		height: 3.25rem;
	}

	@media (max-width: 767px) {
		.site-header--desktop {
			display: none;
		}
		.site-header--mobile {
			display: block;
		}
	}

	@media (max-width: 767px) {
		.site-header--mobile {
			position: sticky;
			top: 0;
			z-index: 30;
		}

		:global(.rt-search--mobile) {
			--rt-search-top: 5.75rem;
			--rt-search-bottom: calc(4.75rem + env(safe-area-inset-bottom, 0px));
		}
	}

	@keyframes site-header-expand {
		from {
			grid-template-rows: 0fr;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header__brief,
		.site-header__brief--open {
			transition: none;
			animation: none;
		}
	}
</style>
