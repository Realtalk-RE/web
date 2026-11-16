<script>
	/**
	 * RealTalk LiveIndicator — canvas N0 "Live · in a row". A 20px Ink pill reading LIVE (11px,
	 * 600), then an optional Meta Ink 2 note ("1,284 listening"). No new color: Ink marks
	 * urgency, never Error red — red stays reserved for actual errors (rule 02), so a live market
	 * feed or a live room reads as "urgent", not "broken".
	 */
	let { label = 'Live', note = '' } = $props();
</script>

<span class="rt-live-indicator">
	<span class="rt-live-indicator__pill">{label}</span>
	{#if note}{note}{/if}
</span>

<style>
	.rt-live-indicator {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
		white-space: nowrap;
	}

	.rt-live-indicator__pill {
		height: 1.25rem;
		padding: 0 0.4375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: 0.6875rem;
		line-height: 1.25rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-transform: uppercase;
	}
</style>
