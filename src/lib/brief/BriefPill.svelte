<script>
	import AudioPill from '#lib/components/AudioPill/AudioPill.svelte';
	import { brief, toggle, togglePreview, next, seek, dismiss } from '#lib/brief/player.svelte.js';

	let { variant = 'full', previewable = false } = $props();
</script>

{#if brief.available && !brief.dismissed}
	<AudioPill
		{variant}
		title={brief.title}
		description={brief.description}
		playing={brief.playing}
		loading={brief.loading}
		live={brief.live}
		time={brief.time}
		duration={brief.duration}
		hasNext={brief.hasNext}
		ontoggle={toggle}
		onnext={next}
		onopen={previewable ? togglePreview : undefined}
		previewOpen={brief.preview}
		onseek={seek}
		ondismiss={variant === 'compact' ? dismiss : undefined}
	/>
{/if}
