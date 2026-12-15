<script>
	/**
	 * RealTalk CalculatorTile — canvas artboard N6 "Analyze". A calculator to pick: a Squircle
	 * 28 tile outlined in Line, its line icon on a 10% Blue tile in Blue Text (raised in a
	 * 3px Paper frame), the name in Body 600 and what it answers in meta Ink 2.
	 */
	import Icon from '../Icon/Icon.svelte';

	let { href = '#', icon = 'calculator', name = '', note = '' } = $props();
</script>

<a class="rt-calc-tile" {href}>
	<span class="rt-calc-tile__frame"
		><span class="rt-calc-tile__icon"><Icon name={icon} size={20} stroke={1.75} /></span></span
	>
	<span class="rt-calc-tile__words">
		<b>{name}</b>
		{#if note}<span>{note}</span>{/if}
	</span>
</a>

<style>
	/* Squircle 28 = Squircle 24 + 4px. */
	.rt-calc-tile {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-calc-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	/* A 16px frame 3px around a 13px tile (nested radius: outer − inset). */
	.rt-calc-tile__frame {
		align-self: flex-start;
		padding: var(--rt-space-1);
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-calc-tile__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem - 3px);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}

	.rt-calc-tile__words {
		display: flex;
		flex-direction: column;
	}
	.rt-calc-tile__words b {
		font-weight: 600;
	}
	.rt-calc-tile__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	@media (max-width: 767px) {
		.rt-calc-tile {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
			padding: var(--rt-space-5);
			gap: var(--rt-space-4);
		}
		.rt-calc-tile__frame {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
		.rt-calc-tile__icon {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem - 3px);
		}
	}
</style>
