<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk BreakingBanner — canvas N0 "Breaking · Ink, never red". A 52px Wash pill: an Ink
	 * "Breaking" pill, the headline in Body 600, then "Read" in Blue Text — the whole strip is one
	 * link. Red stays reserved for actual errors (rule 02) and blue stays the one primary action
	 * (rule 01), so the action is a Blue Text word, not a filled button. Optional `time` sits
	 * before Read; `ondismiss` adds a close button after the link.
	 */
	let { label = 'Breaking', headline = '', time = '', href = '#', ondismiss } = $props();
</script>

<div class="rt-breaking-banner">
	<a class="rt-breaking-banner__link" {href}>
		<span class="rt-breaking-banner__label">{label}</span>
		<b class="rt-breaking-banner__headline">{headline}</b>
		{#if time}<span class="rt-breaking-banner__time">{time}</span>{/if}
		<span class="rt-breaking-banner__read">Read</span>
	</a>
	{#if ondismiss}
		<button
			type="button"
			class="rt-breaking-banner__dismiss"
			onclick={ondismiss}
			aria-label="Dismiss"
		>
			<Icon name="x" size={18} />
		</button>
	{/if}
</div>

<style>
	.rt-breaking-banner {
		display: flex;
		align-items: center;
		height: 3.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-breaking-banner__link {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 100%;
		padding: 0 var(--rt-space-5) 0 0.5rem;
		border-radius: inherit;
		corner-shape: inherit;
		color: inherit;
		text-decoration: none;
	}

	.rt-breaking-banner__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-breaking-banner__label {
		flex: none;
		height: 2.25rem;
		padding: 0 var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-display-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
	}

	.rt-breaking-banner__headline {
		flex: 1;
		min-width: 0;
		font-weight: 600;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.rt-breaking-banner__time {
		flex: none;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-breaking-banner__read {
		flex: none;
		font-weight: 600;
		color: var(--rt-blue-text);
	}

	.rt-breaking-banner__dismiss {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		margin-right: 0.25rem;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: var(--rt-ink-2);
		cursor: pointer;
	}

	.rt-breaking-banner__dismiss:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>
