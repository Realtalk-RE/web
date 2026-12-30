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
	import { flushSync, onMount } from 'svelte';
	import { squad } from '#lib/squad/squad.svelte.js';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';
	import SquadSheet from '#lib/squad/SquadSheet.svelte';
	import SiteTicker from '#lib/ticker/SiteTicker.svelte';
	import { hideTicker, tickerHidden } from '#lib/ticker/hidden.js';
	import { registerSlot } from '#lib/brief/dock.svelte.js';
	import { setLive } from '#lib/brief/player.svelte.js';
	import { calcFocus } from '#lib/calcFocus.svelte.js';

	const notice = $derived.by(() => {
		if (TESTING)
			return {
				label: 'Testing is on',
				text: 'Right-click or send a comment. See what to test.',
				href: '/testing'
			};
		if (BETA)
			return {
				label: 'Every feature is free while we test',
				text: 'Send feedback',
				href: feedbackHref(page.url.pathname)
			};
		return null;
	});

	let tickerClosed = $state(false);

	function closeTicker() {
		tickerClosed = true;
		hideTicker();
	}

	const ctx = useClerkContext();

	const sections = $derived(withInviteCount(SECTIONS, squad.received.length));

	const active = $derived(activeSection(page.url.pathname));

	let mounted = $state(false);
	let searchOpen = $state(false);
	let searchQuery = $state('');

	let hidden = $state(false);
	let scrollAnchor = 0;
	let headerHeight = $state(0);
	let phoneBarHeight = $state(0);
	let deskBarHeight = $state(0);
	const phoneHeaderHeight = $derived(phoneBarHeight ? headerHeight : 0);
	const deskHeaderHeight = $derived(deskBarHeight ? headerHeight : 0);

	$effect(() => {
		if (!phoneHeaderHeight) return;
		document.documentElement.style.setProperty('--site-header-height', `${phoneHeaderHeight}px`);
	});

	const onCalculator = $derived(/^\/analyze\/[^/]+/.test(page.url.pathname));
	const onLearn = $derived(active === 'learn');
	const deskHidden = $derived(hidden && !onCalculator && !onLearn);
	const phoneHidden = $derived((hidden && !onLearn) || calcFocus.active);

	$effect(() => {
		const top = deskHidden || !deskHeaderHeight ? 0 : deskHeaderHeight;
		document.documentElement.style.setProperty('--rail-top', `${top}px`);
		const bottom = deskHidden ? 0 : deskHeaderHeight || phoneHeaderHeight;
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

	function openPhoneSearch() {
		if (page.url.pathname === '/search') {
			document.querySelector('.rt-search__field input')?.focus();
			return;
		}
		flushSync(() => (searchOpen = true));
	}

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}

	onMount(() => {
		startReminders();
		tickerClosed = tickerHidden();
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
	class="site-header"
	class:site-header--hidden={deskHidden}
	class:site-header--phone-hidden={phoneHidden}
	class:site-header--ticker={!tickerClosed}
	bind:offsetHeight={headerHeight}
>
	{#if !tickerClosed}<SiteTicker {notice} onclose={closeTicker} />{/if}
	<div
		class="site-header--desktop"
		bind:offsetHeight={deskBarHeight}
		class:site-header--member={subscribeState === 'member'}
		class:site-header--plan-unknown={subscribeState === 'unknown'}
	>
		<Masthead
			variant="desktop"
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
	<div class="site-header--mobile" bind:offsetHeight={phoneBarHeight}>
		<div class="site-header__bar">
			<Masthead
				variant="mobile"
				onsearchopen={openPhoneSearch}
				onsignin={() => goto(signInHref())}
				profile={{
					href: '/me/profile',
					signedIn: ctx.isLoaded ? !!userId : undefined,
					avatar,
					seed: avatarSeed,
					current: /^\/me(\/|$)/.test(page.url.pathname)
				}}
				{sections}
				{active}
				{live}
				alerts={waiting}
				alertsPanel={showBell ? alertsPanel : undefined}
				onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
			/>
		</div>
	</div>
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

	.site-header--ticker :global(.rt-masthead) {
		background: var(--rt-cta);
	}

	.site-header--ticker :global(.rt-masthead__sheet) {
		border-radius: var(--rt-radius-squircle-24) var(--rt-radius-squircle-24) 0 0;
	}

	:global(html[data-ticker='off']) .site-header :global(.ticker) {
		display: none;
	}

	:global(html[data-ticker='off'])
		.site-header--ticker
		:global(:is(.rt-masthead, .rt-masthead__sheet)) {
		background: var(--rt-screen);
		border-radius: 0;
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
		.site-header--phone-hidden {
			transform: translateY(-100%);
		}

		:global(.rt-search--mobile) {
			--rt-search-top: var(--site-header-height, 7.5rem);
			--rt-search-bottom: env(safe-area-inset-bottom, 0px);
		}
	}
</style>
