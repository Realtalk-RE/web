<script>
	import BreakingBanner from '#lib/components/BreakingBanner/BreakingBanner.svelte';
	import { loadBreaking } from './feedSources.js';

	const DISMISSED_KEY = 'rt-breaking-dismissed';
	let breaking = $state(null);

	$effect(() => {
		loadBreaking().then((b) => {
			let dismissed = '';
			try {
				dismissed = localStorage.getItem(DISMISSED_KEY) ?? '';
			} catch {}
			breaking = b && b.id !== dismissed ? b : null;
		});
	});

	function dismiss() {
		try {
			localStorage.setItem(DISMISSED_KEY, breaking.id);
		} catch {}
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
