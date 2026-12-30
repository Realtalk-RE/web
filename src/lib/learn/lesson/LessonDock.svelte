<script>
	import Button from '#lib/components/Button/Button.svelte';
	import { play } from '#lib/feedback/sound.js';
	import LessonArt from './iso/LessonArt.svelte';

	let { name, icon, href, started = false } = $props();
</script>

<div class="dock">
	<span class="dock__head">
		<span class="dock__art"><LessonArt {icon} size={44} still /></span>
		<span class="dock__text">
			<span class="dock__eyebrow">{started ? 'Up next' : 'Start here'}</span>
			<b class="dock__title">{name}</b>
		</span>
	</span>
	<span class="shine">
		<Button {href} onpointerdown={() => play('tap')}>{started ? 'Continue' : 'Start'}</Button>
	</span>
</div>

<style>
	.dock {
		position: sticky;
		bottom: calc(var(--app-bottom-space, 0px) + var(--rt-space-3) + var(--learn-switch-space, 0px));
		z-index: calc(var(--rt-z-raised) + 1);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		box-sizing: border-box;
		width: 100%;
		max-width: var(--rt-width-narrow);
		margin: 0 auto;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		box-shadow:
			var(--rt-shadow-lift),
			0 0 4rem color-mix(in srgb, var(--rt-blue) 18%, transparent);
	}
	.dock__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.dock__art {
		display: grid;
		place-items: center;
		flex-shrink: 0;
	}
	.dock__text {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
	}
	.dock__eyebrow {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.dock__title {
		font-weight: 600;
		color: var(--rt-ink);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.shine {
		position: relative;
		display: flex;
		border-radius: var(--rt-radius-pill);
		overflow: hidden;
		isolation: isolate;
		box-shadow: 0 4px 0 color-mix(in srgb, var(--rt-cta) 55%, var(--rt-ink));
		transition:
			translate var(--rt-motion-press) ease,
			box-shadow var(--rt-motion-press) ease;
	}
	.shine:active {
		translate: 0 3px;
		box-shadow: 0 1px 0 color-mix(in srgb, var(--rt-cta) 55%, var(--rt-ink));
	}
	.shine :global(.rt-button) {
		flex: 1;
	}
	.shine::before {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(
			115deg,
			transparent 0 38%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 38% 47%,
			transparent 47% 50%,
			color-mix(in srgb, var(--rt-on-cta) 30%, transparent) 50% 55%,
			transparent 55%
		);
		translate: -110% 0;
	}
	@media (max-width: 767px) {
		.dock {
			z-index: calc(var(--rt-z-raised) + 3);
			gap: var(--rt-space-4);
			border: 2px solid var(--rt-line);
			background: var(--rt-paper);
		}
		.dock__art,
		.dock__eyebrow {
			display: none;
		}
		.dock__title {
			font-size: var(--rt-title-size);
			line-height: var(--rt-title-line);
			text-align: center;
			white-space: normal;
		}
		.shine :global(.rt-button) {
			height: 3rem;
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
	}
	@media (min-width: 768px) {
		.dock {
			flex-direction: row;
			align-items: center;
			gap: var(--rt-space-4);
			bottom: var(--rt-space-4);
		}
		.dock__head {
			flex: 1;
			min-width: 0;
		}
		.shine {
			flex: none;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.shine::before {
			animation: sweep var(--rt-motion-slow) ease-in-out var(--rt-motion-slow) infinite;
		}
		.shine:hover::before,
		.shine:focus-within::before {
			animation: glint var(--rt-motion-slow) ease-in-out var(--rt-motion-press) both;
		}
		.dock {
			animation: rise var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion) backwards;
		}
	}
	@keyframes sweep {
		0% {
			translate: -110% 0;
		}
		18%,
		100% {
			translate: 110% 0;
		}
	}
	@keyframes glint {
		from {
			translate: -110% 0;
		}
		to {
			translate: 110% 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 1.5rem;
		}
	}
</style>
