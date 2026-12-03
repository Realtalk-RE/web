<script>
	import AudioPill from '#lib/components/AudioPill/AudioPill.svelte';
	import { brief, toggle, next, seek, dismiss } from '#lib/brief/player.svelte.js';

	let { variant = 'full' } = $props();
</script>

{#if brief.available && !brief.dismissed}
	<AudioPill
		{variant}
		title={brief.title}
		description={brief.description}
		playing={brief.playing}
		live={brief.live}
		time={brief.time}
		duration={brief.duration}
		hasNext={brief.hasNext}
		ontoggle={toggle}
		onnext={next}
		onseek={seek}
		ondismiss={variant === 'compact' ? dismiss : undefined}
	/>
{/if}
