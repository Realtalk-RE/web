<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import { hydrateProgress, isDone, progress } from './progress.svelte.js';
	import { play } from './sound.js';
	import LessonArt from './iso/LessonArt.svelte';

	let { subjectId, topics, readHref } = $props();

	const SWAY = [0, 1, 1.4, 1, 0, -1, -1.4, -1];
	const ROW = 10;
	let ready = $state(false);

	onMount(() => {
		hydrateProgress();
		ready = true;
	});

	const done = $derived(
		ready ? topics.map((t) => isDone(subjectId, t.id)) : topics.map(() => false)
	);
	const doneCount = $derived(done.filter(Boolean).length);
	const nextIndex = $derived(done.indexOf(false));
	const xOf = (i) => 50 + SWAY[i % SWAY.length] * 18;
	const yOf = (i) => (i + 0.5) * ROW;

	function curve(count) {
		let d = `M ${xOf(0)},${yOf(0)}`;
		for (let i = 1; i < count; i++) {
			const midY = (yOf(i - 1) + yOf(i)) / 2;
			d += ` C ${xOf(i - 1)},${midY} ${xOf(i)},${midY} ${xOf(i)},${yOf(i)}`;
		}
		return d;
	}

	const fullPath = $derived(curve(topics.length));
	const reached = $derived(nextIndex === -1 ? topics.length : nextIndex + 1);
	const progressPath = $derived(curve(reached));
</script>

<div class="path-wrap">
	<StatStrip
		size="body"
		stats={[
			{
				label: 'Lessons done',
				value: `${doneCount} of ${topics.length}`,
				tone: doneCount ? 'up' : undefined
			},
			{ label: 'Total XP', value: `${ready ? progress.xp : 0}` },
			{ label: 'Day streak', value: `${ready ? progress.streak : 0}` }
		]}
	/>

	<ol class="path" style:--rows={topics.length} aria-label="Lessons">
		<svg
			class="path__line"
			viewBox="0 0 100 {topics.length * ROW}"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={fullPath} class="track" />
			{#if reached > 1}<path d={progressPath} class="trail" pathLength="1" />{/if}
		</svg>

		{#each topics as topic, i (topic.id)}
			{@const state = done[i] ? 'done' : i === nextIndex ? 'next' : 'later'}
			<li class="node node--{state}" style:--x="{xOf(i)}%" style:--y={i} style:--i={i}>
				<a
					class="node__button"
					href="/learn/play/{subjectId}/{topic.id}"
					aria-label="{topic.name}{done[i] ? ', done' : ''}"
					onpointerdown={() => play('tap')}
				>
					<span class="node__art"
						><LessonArt icon={topic.icon} size={68} float={state === 'next'} /></span
					>
					{#if done[i]}
						<span class="node__check" aria-hidden="true"
							><Icon name="check" size={14} stroke={3} /></span
						>
					{/if}
				</a>
				{#if state === 'next'}<span class="node__start" aria-hidden="true"
						>{doneCount ? 'Next' : 'Start'}</span
					>{/if}
				<span class="node__label">
					<b>{topic.name}</b>
					{#if readHref}<a href={readHref(topic)} class="node__read">Read notes</a>{/if}
				</span>
			</li>
		{/each}
	</ol>

	{#if ready && nextIndex !== -1}
		{@const next = topics[nextIndex]}
		<div class="dock">
			<span class="dock__head">
				<span class="dock__art"><LessonArt icon={next.icon} size={44} still /></span>
				<span class="dock__text">
					<span class="dock__eyebrow">{doneCount ? 'Up next' : 'Start here'}</span>
					<b class="dock__title">{next.name}</b>
				</span>
			</span>
			<span class="shine">
				<Button href="/learn/play/{subjectId}/{next.id}" onpointerdown={() => play('tap')}
					>{doneCount ? 'Continue' : 'Start'}</Button
				>
			</span>
		</div>
	{/if}
</div>

<style>
	.path-wrap {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		width: 100%;
		max-width: 32rem;
		margin: 0 auto;
	}
	.dock {
		position: sticky;
		bottom: calc(var(--app-tab-bar-space, 0px) + var(--rt-space-3));
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		border: 2px solid var(--rt-line);
		box-shadow: var(--rt-shadow-lift);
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
		font-weight: 700;
		color: var(--rt-blue-text);
	}
	.dock__title {
		font-weight: 700;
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
	.shine::before,
	.shine::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.shine::after {
		background: linear-gradient(
			115deg,
			transparent 0 74%,
			color-mix(in srgb, var(--rt-on-cta) 22%, transparent) 74% 82%,
			transparent 82% 85%,
			color-mix(in srgb, var(--rt-on-cta) 22%, transparent) 85% 90%,
			transparent 90%
		);
	}
	.shine::before {
		background: linear-gradient(
			115deg,
			transparent 0 40%,
			color-mix(in srgb, var(--rt-on-cta) 35%, transparent) 40% 48%,
			transparent 48%
		);
		translate: -110% 0;
	}
	@media (min-width: 768px) {
		.dock {
			bottom: var(--rt-space-4);
		}
	}
	.path {
		--row: 12.5rem;
		position: relative;
		list-style: none;
		margin: 0;
		padding: 0;
		height: calc(var(--rows) * var(--row));
	}
	.path__line {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.track,
	.trail {
		fill: none;
		vector-effect: non-scaling-stroke;
		stroke-linecap: round;
	}
	.track {
		stroke: var(--rt-line);
		stroke-width: 6;
		stroke-dasharray: 2 12;
	}
	.trail {
		stroke: var(--rt-up);
		stroke-width: 6;
		stroke-dasharray: 1;
	}
	.node {
		position: absolute;
		left: var(--x);
		top: calc((var(--y) + 0.5) * var(--row));
		translate: -50% -2.75rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		width: 9rem;
	}
	.node__button {
		--ring: color-mix(in srgb, var(--rt-ink) 10%, var(--rt-paper));
		position: relative;
		display: grid;
		place-items: center;
		width: 5.5rem;
		height: 5.5rem;
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-paper);
		border: 2px solid var(--ring);
		border-bottom-width: 6px;
		box-sizing: border-box;
		text-decoration: none;
		box-shadow: var(--rt-shadow-lift);
		transition:
			translate var(--rt-motion-press) ease,
			border-bottom-width var(--rt-motion-press) ease,
			scale var(--rt-motion) var(--rt-motion-ease);
	}
	.node--done .node__button {
		--ring: var(--rt-up);
	}
	.node--next .node__button {
		--ring: var(--rt-blue);
	}
	.node__art {
		display: grid;
		place-items: center;
		transition:
			filter var(--rt-motion) ease,
			opacity var(--rt-motion) ease;
	}
	.node--later .node__art {
		filter: saturate(0.35);
		opacity: 0.7;
	}
	.node--later .node__button:hover .node__art {
		filter: none;
		opacity: 1;
	}
	.node__button:hover {
		scale: 1.06;
	}
	.node__button:active {
		translate: 0 3px;
		border-bottom-width: 3px;
	}
	.node__button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.node__check {
		position: absolute;
		right: 0;
		bottom: 0;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-up);
		box-shadow: var(--rt-shadow-lift);
	}
	.node__start {
		position: absolute;
		top: 0;
		translate: 0 -2.5rem;
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		border: 2px solid var(--rt-blue);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 700;
		box-shadow: var(--rt-shadow-lift);
		pointer-events: none;
	}
	.node__label {
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-screen);
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.node__label b {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.node--later .node__label b {
		color: var(--rt-ink-2);
	}
	.node__read {
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.node__read:hover {
		text-decoration: underline;
	}
	@media (prefers-reduced-motion: no-preference) {
		.trail {
			animation: draw 1.2s var(--rt-motion-ease-out) 200ms backwards;
		}
		.node {
			animation: pop-in 520ms var(--rt-motion-ease) calc(var(--i) * 60ms) backwards;
		}
		.node--next .node__button::after {
			content: '';
			position: absolute;
			inset: -0.5rem;
			border-radius: var(--rt-radius-squircle-24);
			border: 3px solid var(--rt-blue);
			animation: ripple 1.8s ease-out infinite;
			pointer-events: none;
		}
		.node__start {
			animation: bob 1.6s ease-in-out infinite;
		}
		.shine::before {
			animation: sweep 3.2s var(--rt-motion-ease-out) 800ms infinite;
		}
		.shine:hover::before {
			animation-duration: 1.2s;
		}
		.dock {
			animation: rise 520ms var(--rt-motion-ease) 300ms backwards;
		}
	}
	@keyframes sweep {
		0% {
			translate: -110% 0;
		}
		45%,
		100% {
			translate: 110% 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			translate: 0 1.5rem;
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}
	@keyframes pop-in {
		from {
			opacity: 0;
			scale: 0.6;
		}
	}
	@keyframes ripple {
		from {
			opacity: 0.7;
			scale: 0.9;
		}
		to {
			opacity: 0;
			scale: 1.35;
		}
	}
	@keyframes bob {
		50% {
			translate: 0 -2.875rem;
		}
	}
</style>
