<script>
	import { useClerkContext } from 'svelte-clerk';
	import { featureOn } from '#lib/features.js';
	import { alerts, watchAlerts } from '#lib/forums/alerts.svelte.js';
	import { signInHref } from '#lib/auth';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';
	import { clampScroll, nextScrollHide } from '#lib/scrollHide.js';
	import { getProfile, adoptAccountPhoto, accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import {
		MENU_TAB,
		SECTIONS,
		SITE_MAP,
		activeSection,
		profilePath,
		withInviteCount
	} from '#lib/nav.js';
	import Icon from '#lib/components/Icon/Icon.svelte';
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
	import { openRail, siteMenu, toggleSiteMenu } from '#lib/rail.svelte.js';

	const ctx = useClerkContext();

	const sections = $derived(withInviteCount(SECTIONS, squad.received.length));
	const deskSections = $derived([MENU_TAB, ...sections]);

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

	onMount(startReminders);

	$effect(() => {
		if (userId && featureOn('notifications')) return watchAlerts();
	});
</script>

<div
	class="site-header site-header--desktop"
	bind:offsetHeight={deskHeaderHeight}
	class:site-header--hidden={hidden && !onCalculator}
	class:site-header--member={subscribeState === 'member'}
	class:site-header--plan-unknown={subscribeState === 'unknown'}
>
	<Masthead
		variant="desktop"
		banner={BETA ? 'Every feature is free while we test.' : ''}
		bannerLink={BETA ? { label: 'Send feedback', href: feedbackHref(page.url.pathname) } : null}
		sections={deskSections}
		{active}
		menuOpen={siteMenu.open}
		onmenu={toggleSiteMenu}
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
		alerts={reminders.due.length + alerts.unread}
		onalerts={() =>
			goto(!alerts.unread && reminders.due.length ? '/me/profile#reminders' : '/me/notifications')}
	>
		{#snippet searchEnd()}
			<a
				class="site-header__map"
				href={SITE_MAP.href}
				aria-current={page.url.pathname === SITE_MAP.href ? 'page' : undefined}
			>
				<Icon name={SITE_MAP.icon} size={16} />{SITE_MAP.label}
			</a>
		{/snippet}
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
			banner={BETA ? 'Beta: every feature is free while we test.' : ''}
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
	.site-header:has(:global(.rt-masthead-account__list)),
	.site-header:has(:global(.rt-masthead__menu)) {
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

	.site-header__map {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
		text-decoration: none;
		white-space: nowrap;
	}
	.site-header__map:hover,
	.site-header__map:focus-visible,
	.site-header__map[aria-current='page'] {
		color: var(--rt-ink);
	}

	@media (min-width: 768px) {
		.site-header--desktop {
			margin-left: calc(var(--rail-width) * -1);
			width: calc(100% + var(--rail-width));
		}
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
