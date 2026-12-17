<script module>
	import { MOODS, PALETTE, davidSvg } from './david.js';

	const ART = {
		david: { draw: davidSvg, moods: MOODS, palette: PALETTE }
	};
</script>

<script>
	let { character = 'david', mood = 'idle', size = 48 } = $props();

	const art = $derived(Object.hasOwn(ART, character) ? ART[character] : null);
	const shownMood = $derived(art?.moods.includes(mood) ? mood : 'idle');
	const paletteVars = $derived(
		Object.entries(art?.palette ?? {})
			.map(([name, value]) => `--${name}: ${value}`)
			.join('; ')
	);
</script>

{#if art}
	<span
		class={['rt-character', `rt-character--${shownMood}`]}
		style={paletteVars}
		style:--size="{size}px"
	>
		{@html art.draw(shownMood)}
	</span>
{/if}

<style>
	.rt-character {
		display: inline-block;
		flex: none;
		width: var(--size);
		height: var(--size);
	}
	.rt-character :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-character :global(:is([class$='-head'], [class$='-eyes'], [class$='-hand'])) {
			transform-box: fill-box;
		}
		.rt-character :global([class$='-head']) {
			--seconds: 4s;
			transform-origin: 50% 100%;
			animation: rt-character-breathe var(--seconds, var(--rt-motion-slow)) ease-in-out infinite;
		}
		.rt-character:is(
				.rt-character--idle,
				.rt-character--greet,
				.rt-character--thinking,
				.rt-character--oops
			)
			:global([class$='-eyes']) {
			--seconds: 4.6s;
			transform-origin: 50% 50%;
			animation: rt-character-blink var(--seconds, var(--rt-motion-slow)) linear infinite;
		}
		.rt-character :global([class$='-hand']) {
			transform-origin: 50% 100%;
		}
		.rt-character--greet :global([class$='-hand']) {
			--seconds: 1.6s;
			animation: rt-character-wave var(--seconds, var(--rt-motion-slow)) ease-in-out infinite;
		}
		.rt-character--celebrate :global([class$='-hand']) {
			--seconds: 1s;
			animation: rt-character-cheer var(--seconds, var(--rt-motion-slow)) ease-in-out infinite;
		}
	}
	@keyframes rt-character-breathe {
		50% {
			transform: translateY(-2px) rotate(0.6deg);
		}
	}
	@keyframes rt-character-blink {
		0%,
		94%,
		100% {
			transform: scaleY(1);
		}
		97% {
			transform: scaleY(0.08);
		}
	}
	@keyframes rt-character-wave {
		0%,
		100% {
			transform: rotate(-3deg);
		}
		50% {
			transform: rotate(6deg);
		}
	}
	@keyframes rt-character-cheer {
		50% {
			transform: translateY(-4px);
		}
	}
</style>
