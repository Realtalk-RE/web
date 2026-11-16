<script>
	/**
	 * RealTalk SpacesClipSheet — canvas artboard N7 "Create clip". A Paper sheet from the
	 * bottom over the dimmed room (32px top corners, a Line grabber): Cancel, "Clip the last
	 * 30 seconds", the clip as it will look, the promise to speakers in meta Ink 2, and Post
	 * clip in Ink at the foot.
	 */
	import Button from '../Button/Button.svelte';
	import SpacesClip from './SpacesClip.svelte';

	let { clip = {}, oncancel, onpost } = $props();

	const uid = $props.id();
</script>

<div class="rt-clip-sheet" role="dialog" aria-modal="true" aria-labelledby="rt-clip-sheet-{uid}">
	<span class="rt-clip-sheet__grabber" aria-hidden="true"></span>
	<div class="rt-clip-sheet__head">
		<span class="rt-clip-sheet__cancel">
			<Button variant="ghost" size="small" onclick={oncancel}>Cancel</Button>
		</span>
		<b id="rt-clip-sheet-{uid}">Clip the last 30 seconds</b>
	</div>
	<SpacesClip {...clip} size="sheet" />
	<p class="rt-clip-sheet__note">
		Speakers are told when someone clips them. Clips stay up for 30 days.
	</p>
	<span class="rt-clip-sheet__fill"></span>
	<Button variant="secondary" onclick={onpost}>Post clip</Button>
</div>

<style>
	/* Fills the space it's given, from where the sheet starts to the bottom of the screen. */
	.rt-clip-sheet {
		box-sizing: border-box;
		height: 100%;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 0.5rem 1.25rem 2.125rem;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem)
			calc(var(--rt-radius-squircle-40) - 0.5rem) 0 0;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-clip-sheet__grabber {
		align-self: center;
		width: 2.5rem;
		height: 0.3125rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}

	/* Cancel on the left, the title centered on the sheet. */
	.rt-clip-sheet__head {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
	}
	.rt-clip-sheet__cancel {
		justify-self: start;
		margin-left: -1.25rem;
	}
	.rt-clip-sheet__head b {
		font-weight: 600;
	}

	.rt-clip-sheet__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-clip-sheet__fill {
		flex: 1;
	}
</style>
