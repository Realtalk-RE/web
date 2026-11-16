<script>
	/**
	 * RealTalk Kicker — canvas N0 "Kickers". The label over a headline.
	 *  - plain: a section ("Market wrap") in Body, Ink 2.
	 *  - blue:  a story type ("Member analysis", "Explainer", "Podcast") in Meta 600, Blue Text.
	 */
	let { label = '', tone = 'plain' } = $props();
</script>

<span class="rt-kicker rt-kicker--{tone}">{label}</span>

<style>
	.rt-kicker {
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}

	.rt-kicker--blue {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
</style>
