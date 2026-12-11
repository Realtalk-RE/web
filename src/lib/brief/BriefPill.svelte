<script>
	import { scale } from 'svelte/transition';
	import AudioPill from '#lib/components/AudioPill/AudioPill.svelte';
	import { brief, toggle, togglePreview, next, seek, dismiss } from '#lib/brief/player.svelte.js';

	let { previewable = false } = $props();
</script>

{#if brief.available && !brief.dismissed}
	<div
		class="brief-pill"
		class:brief-pill--fill={!brief.preview}
		transition:scale={{ start: 0.9, duration: 220 }}
	>
		<AudioPill
			title={brief.title}
			image={brief.image}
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
			ondismiss={dismiss}
		/>
	</div>
{/if}

<style>
	.brief-pill {
		transform-origin: top right;
	}
	.brief-pill--fill {
		box-sizing: border-box;
		height: 100%;
		padding-block: var(--rt-space-2);
	}
</style>
