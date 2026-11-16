<script>
	/**
	 * RealTalk SpacesWave — the five-bar "someone is talking" mark from canvas N7, filled in
	 * currentColor (on a speaking badge, in the now-playing bar). Decorative.
	 */
	let { size = 14 } = $props();
</script>

<svg class="rt-spaces-wave" width={size} height={size} viewBox="0 0 18 24" aria-hidden="true">
	<rect x="2" y="6" width="2" height="12" rx="1" />
	<rect x="5" y="9" width="2" height="6" rx="1" />
	<rect x="8" y="4" width="2" height="16" rx="1" />
	<rect x="11" y="8" width="2" height="8" rx="1" />
	<rect x="14" y="5" width="2" height="14" rx="1" />
</svg>

<style>
	.rt-spaces-wave {
		flex: none;
		fill: currentColor;
	}
</style>
