<script>
	/**
	 * RealTalk Meter — canvas N0 "Nav bar · account states" and "Meter and paywall". The free-
	 * article count on a 28px Wash pill, Meta 600 in Ink 2 ("2 free articles left", "You’ve read
	 * your 4 free articles this month"). Never blue: it informs, Subscribe is the action.
	 */
	let { label = '' } = $props();
</script>

<span class="rt-meter">{label}</span>

<style>
	.rt-meter {
		flex: none;
		height: 1.75rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: 1.75rem;
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 600;
		white-space: nowrap;
	}
</style>
