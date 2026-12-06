<script>
	/**
	 * The red breaking news bar at the top of the home Feed (Master Spec, October 24). Staff turn
	 * it on for big moments (GET /api/v1/feed/breaking); the x hides it until the next story.
	 */
	import BreakingBanner from '#lib/components/BreakingBanner/BreakingBanner.svelte';
	import { loadBreaking } from './feedSources.js';

	const DISMISSED_KEY = 'rt-breaking-dismissed';
	let breaking = $state(null);

	$effect(() => {
		loadBreaking().then((b) => {
			let dismissed = '';
			try {
				dismissed = localStorage.getItem(DISMISSED_KEY) ?? '';
			} catch {
				// storage blocked: show it
			}
			breaking = b && b.id !== dismissed ? b : null;
		});
	});

	function dismiss() {
		try {
			localStorage.setItem(DISMISSED_KEY, breaking.id);
		} catch {
			// storage blocked: hidden for this page view
		}
		breaking = null;
	}
</script>

{#if breaking}
	<BreakingBanner
		headline={breaking.headline}
		time={breaking.time}
		href={breaking.href}
		ondismiss={dismiss}
	/>
{/if}
