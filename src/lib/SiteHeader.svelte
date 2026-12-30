<script>
	import { useClerkContext } from 'svelte-clerk';
	import { featureOn } from '#lib/features.js';
	import AlertsPanel from '#lib/AlertsPanel.svelte';
	import { alerts, watchAlerts } from '#lib/forums/alerts.svelte.js';
	import { signInHref } from '#lib/auth';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import { TESTING } from '#lib/testing/mode.js';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';
	import { clampScroll, nextScrollHide } from '#lib/scrollHide.js';
	import { getProfile, adoptAccountPhoto, accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { SECTIONS, activeSection, profilePath, withInviteCount } from '#lib/nav.js';
	import { reminders, startReminders } from '#lib/vault/reminders.svelte.js';
	import { onMount } from 'svelte';
	import { squad } from '#lib/squad/squad.svelte.js';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';
	import SquadSheet from '#lib/squad/SquadSheet.svelte';
	import BriefPill from '#lib/brief/BriefPill.svelte';
	import { registerSlot } from '#lib/brief/dock.svelte.js';
	import { brief, setLive } from '#lib/brief/player.svelte.js';
	import { calcFocus, quietBrief } from '#lib/calcFocus.svelte.js';
	import { openRail } from '#lib/rail.svelte.js';

	const TESTING_LINK = { label: 'See what to test', href: '/testing' };

	const ctx = useClerkContext();

	const sections = $derived(withInviteCount(SECTIONS, squad.received.length));

	const active = $derived(activeSection(page.url.pathname));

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

	let mounted = $state(false);
	let searchOpen = $state(false);
	let searchQuery = $state('');

	let hidden = $state(false);
	let scrollAnchor = 0;
	let phoneHeaderHeight = $state(0);
	let deskHeaderHeight = $state(0);

	$effect(() => {
		if (!phoneHeaderHeight) return;
		document.documentElement.style.setProperty('--site-header-height', `${phoneHeaderHeight}px`);
	});

	const onCalculator = $derived(/^\/analyze\/[^/]+/.test(page.url.pathname));

	$effect(() => {
		const hiding = hidden && !onCalculator;
		const top = hiding || !deskHeaderHeight ? 0 : deskHeaderHeight;
		document.documentElement.style.setProperty('--rail-top', `${top}px`);
		const bottom = hiding ? 0 : deskHeaderHeight || phoneHeaderHeight;
		document.documentElement.style.setProperty('--header-bottom', `${bottom}px`);
	});

	function trackScroll() {
		const maxY = document.documentElement.scrollHeight - window.innerHeight;
		const y = clampScroll(window.scrollY, maxY);
		({ anchor: scrollAnchor, hidden } = nextScrollHide({ anchor: scrollAnchor, hidden }, y));
	}

	$effect(() => {
		window.addEventListener('scroll', trackScroll, { passive: true });
		return () => window.removeEventListener('scroll', trackScroll);
	});

	const waiting = $derived(reminders.due.length + alerts.posts.length);
	const showBell = $derived(!!ctx.auth?.userId || (mounted && reminders.all.length > 0));

	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');
	const userId = $derived(ctx.auth?.userId);
	const avatar = $derived(me.avatarUrl || accountPhoto(ctx.user));
	const avatarSeed = $derived(me.handle || (userId ?? ''));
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

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (userId) squad.load();
		else squad.reset();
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

	onMount(() => {
		startReminders();
		mounted = true;
	});

	$effect(() => {
		if (userId && featureOn('notifications')) return watchAlerts();
	});
</script>

{#snippet alertsPanel(close, sheet)}
	<AlertsPanel signedIn={!!userId} {sheet} onclose={close} />
{/snippet}

<div
	class="site-header site-header--desktop"
	bind:offsetHeight={deskHeaderHeight}
	class:site-header--hidden={hidden && !onCalculator}
	class:site-header--member={subscribeState === 'member'}
	class:site-header--plan-unknown={subscribeState === 'unknown'}
>
	<Masthead
		variant="desktop"
		banner={TESTING
			? 'Testing is on. Right-click anything to comment.'
			: BETA
				? 'Every feature is free while we test.'
				: ''}
		bannerLink={TESTING
			? TESTING_LINK
			: BETA
				? { label: 'Send feedback', href: feedbackHref(page.url.pathname) }
				: null}
		{sections}
		{active}
		{account}
		freeLeft={null}
		{avatar}
		{avatarSeed}
		{live}
		squadInvites={squad.received.length}
		onsquad={() => squad.openSheet()}
		onsearchopen={() => (searchOpen = true)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto(signInHref())}
		onsubscribe={() => (BETA ? goto(ctx.auth?.userId ? '/beta' : signInHref()) : openPlans())}
		onprofile={() => goto(profilePath(me.handle))}
		onsettings={() => goto('/me/settings/account')}
		onsignout={signOut}
		alerts={waiting}
		alertsPanel={showBell ? alertsPanel : undefined}
	>
		{#snippet sectionsEnd()}<div class="site-header__slot" use:registerSlot></div>{/snippet}
	</Masthead>
</div>
<div
	class="site-header site-header--mobile"
	class:site-header--hidden={hidden || calcFocus.active}
	bind:offsetHeight={phoneHeaderHeight}
>
	<div class="site-header__bar">
		<Masthead
			variant="mobile"
			banner={TESTING ? 'Testing is on.' : BETA ? 'Beta: every feature is free while we test.' : ''}
			bannerLink={TESTING ? TESTING_LINK : null}
			search={{ href: '/search', current: page.url.pathname === '/search' }}
			profile={{
				href: '/me/profile',
				signedIn: !!userId,
				avatar,
				seed: avatarSeed,
				current: /^\/me(\/|$)/.test(page.url.pathname)
			}}
			{sections}
			{active}
			{live}
			alerts={waiting}
			alertsPanel={showBell ? alertsPanel : undefined}
			onrail={openRail}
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
<SquadSheet />

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: var(--rt-z-header);
		transition: transform var(--rt-motion) ease-out;
	}

	.site-header:has(:global([aria-expanded='true'])),
	.site-header:has(:global(.rt-masthead__more-list)),
	.site-header:has(:global(.rt-masthead-account__list)) {
		z-index: var(--rt-z-menu);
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
		transition: grid-template-rows var(--rt-motion-slow) var(--rt-motion-ease-out);
	}
	.site-header__brief--open {
		grid-template-rows: 1fr;
		animation: site-header-expand var(--rt-motion-slow) var(--rt-motion-ease-out);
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
		height: 3rem;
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
			z-index: var(--rt-z-header);
		}

		:global(.rt-search--mobile) {
			--rt-search-top: var(--site-header-height, 7.5rem);
			--rt-search-bottom: env(safe-area-inset-bottom, 0px);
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
