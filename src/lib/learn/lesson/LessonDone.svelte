<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Character from '#lib/components/Character/Character.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import { burst } from '#lib/components/Confetti/Confetti.svelte';
	import { play } from '#lib/feedback/sound.js';

	let { lesson, result, exitHref } = $props();

	const SPARKS = 10;
	let shownXp = $state(0);
	let medal = $state();

	const accuracy = $derived(
		result.questions ? Math.round((result.correct / result.questions) * 100) : 100
	);

	onMount(() => {
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduce || result.xp === 0) {
			shownXp = result.xp;
			return;
		}
		const started = performance.now();
		const length = 900;
		let frame;
		let lastTick = 0;
		const tick = (now) => {
			const t = Math.min(1, (now - started) / length);
			shownXp = Math.round(result.xp * (1 - (1 - t) ** 3));
			if (now - lastTick > 70 && t < 1) {
				play('tick');
				lastTick = now;
			}
			if (t < 1) frame = requestAnimationFrame(tick);
		};
		const kickoff = setTimeout(() => {
			frame = requestAnimationFrame(tick);
			burst(medal, { count: 36 });
		}, 450);
		return () => {
			clearTimeout(kickoff);
			cancelAnimationFrame(frame);
		};
	});
</script>

<section class="done" aria-labelledby="done-title">
	<div class="done__medal" bind:this={medal} aria-hidden="true">
		<svg viewBox="0 0 160 160">
			<circle cx="80" cy="80" r="64" class="disc" />
			<circle cx="80" cy="80" r="64" class="ring" pathLength="100" />
			{#each Array.from({ length: SPARKS }, (_, i) => i) as i (i)}
				<g
					class="spark"
					style:rotate="{(360 / SPARKS) * i + (i % 2 ? 8 : -8)}deg"
					style:--d="{i * 40}ms"
				>
					<line x1="80" y1="6" x2="80" y2={i % 2 ? 14 : 18} />
				</g>
			{/each}
		</svg>
		<span class="done__check"><Icon name="check" size={56} stroke={3} /></span>
	</div>

	<h1 id="done-title" class="done__title">Lesson complete</h1>
	<p class="done__sub">{lesson.title}</p>

	<div class="done__stats">
		<StatStrip
			stats={[
				{ label: 'XP earned', value: `+${shownXp}`, tone: 'up' },
				{ label: 'Accuracy', value: `${accuracy}%` },
				{ label: 'Day streak', value: `${result.streak}` }
			]}
		/>
	</div>

	{#if result.david}
		<div class="done__david">
			<Character mood={result.david.mood} size={96} />
			<p class="done__line">{result.david.line}</p>
		</div>
	{:else if result.streak > 1}
		<p class="done__streak">
			<Icon name="star" size={18} weight="fill" />
			{result.streak} days in a row. Come back tomorrow to keep it going.
		</p>
	{/if}

	<div class="done__actions">
		<Button variant="primary" href={exitHref}>Back to the path</Button>
	</div>
</section>

<style>
	.done {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-4);
		width: 100%;
		max-width: var(--rt-width-narrow);
		margin: 0 auto;
		padding: var(--rt-space-7) 0;
		text-align: center;
	}
	.done__medal {
		position: relative;
		display: grid;
		place-items: center;
		width: 10rem;
		height: 10rem;
	}
	.done__medal svg {
		grid-area: 1 / 1;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.disc {
		fill: var(--rt-up);
	}
	.ring {
		fill: none;
		stroke: var(--rt-gold-2);
		stroke-width: 6;
		stroke-dasharray: 100;
		stroke-linecap: round;
		transform-box: view-box;
		transform-origin: 80px 80px;
		rotate: -90deg;
	}
	.spark {
		transform-box: view-box;
		transform-origin: 80px 80px;
	}
	.spark line {
		stroke: var(--rt-gold-3);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.done__check {
		grid-area: 1 / 1;
		display: grid;
		color: var(--rt-on-cta);
	}
	.done__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-display-weight);
	}
	.done__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.done__stats {
		width: 100%;
	}
	.done__stats :global(dd) {
		font-variant-numeric: tabular-nums;
	}
	.done__david {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-3);
		text-align: start;
	}
	.done__line {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink);
		text-wrap: balance;
	}
	.done__streak {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.done__streak :global(svg) {
		color: var(--rt-gold-3);
	}
	.done__actions {
		display: flex;
		justify-content: center;
		width: 100%;
		padding-top: var(--rt-space-4);
	}
	.done__actions :global(.rt-button) {
		flex: 1;
		max-width: 18rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		.done__medal {
			animation: land var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
		.ring {
			animation: draw var(--rt-motion-slow) var(--rt-motion-ease-out) var(--rt-motion) backwards;
		}
		.spark {
			animation: flare var(--rt-motion-slow) var(--rt-motion-ease-out)
				calc(var(--rt-motion-slow) + var(--d)) backwards;
		}
		.done__check {
			animation: stamp var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion-slow) backwards;
		}
		.done__title,
		.done__sub,
		.done__stats,
		.done__david {
			animation: rise var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion-slow) backwards;
		}
	}
	@keyframes land {
		from {
			scale: 0.4;
			opacity: 0;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 100;
		}
	}
	@keyframes flare {
		from {
			opacity: 0;
			scale: 0.6;
		}
	}
	@keyframes stamp {
		from {
			scale: 0;
			rotate: -30deg;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 1rem;
		}
	}
</style>
