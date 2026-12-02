<script>
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import { openAuth } from '#lib/authSheet.svelte.js';

	const ctx = useClerkContext();

	const tabs = [
		{ id: 'home', icon: 'today', label: 'Today' },
		{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
		{ id: 'doors', icon: 'briefcase', label: 'My doors' },
		{ id: 'map', icon: 'pin', label: 'Map' },
		{ id: 'profile', icon: 'account', label: 'You' }
	];
	const routeFor = {
		home: '/',
		analyze: '/analyze',
		doors: '/portfolio',
		map: '/map',
		profile: '/me/profile'
	};

	const active = $derived(
		page.url.pathname.startsWith('/analyze')
			? 'analyze'
			: /^\/(portfolio|doors)(\/|$)/.test(page.url.pathname)
				? 'doors'
				: page.url.pathname.startsWith('/map')
					? 'map'
					: page.url.pathname.startsWith('/me')
						? 'profile'
						: 'home'
	);

	function choose(id) {
		if (id === 'profile' && ctx.isLoaded && !ctx.auth?.userId) {
			openAuth(routeFor.profile);
			return;
		}
		goto(routeFor[id]);
	}
</script>

<TabBar size="full" {tabs} {active} onchange={choose} />
