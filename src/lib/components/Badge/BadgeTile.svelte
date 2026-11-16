<script>
	/**
	 * RealTalk BadgeTile — canvas artboard 11, one badge explained: a Wash tile (radius 40 − 8)
	 * with the 32px badge, its name and how it's earned. Pressed shows a 2px Ink ring; pair
	 * with BadgeNote to show the proof for the picked one.
	 */
	import Badge from './Badge.svelte';

	let { kind = 'verified-owner', title = '', how = '', pressed = false, onclick } = $props();
</script>

<button type="button" class="rt-badge-tile" aria-pressed={pressed} {onclick}>
	<Badge {kind} size={32} />
	<b>{title}</b>
	<span>{how}</span>
</button>

<style>
	.rt-badge-tile {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 1.25rem;
		border: 0;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: left;
		cursor: pointer;
	}
	.rt-badge-tile[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}
	.rt-badge-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	b {
		font-weight: 600;
	}
	span {
		color: var(--rt-ink-2);
	}
</style>
