<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { hydrateProgress, isDone } from './progress.svelte.js';
	import { play } from '#lib/feedback/sound.js';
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
					<svg class="plat" viewBox="0 0 120 76" aria-hidden="true">
						{#if state === 'next'}<ellipse
								class="plat__glow"
								cx="60"
								cy="44"
								rx="58"
								ry="26"
							/>{/if}
						<path class="plat__side" d="M6,32 v12 a54,24 0 0 0 108,0 v-12 z" />
						<ellipse class="plat__top" cx="60" cy="32" rx="54" ry="24" />
						<ellipse class="plat__ring" cx="60" cy="32" rx="41" ry="18" />
						<ellipse class="plat__well" cx="60" cy="32" rx="31" ry="13.5" />
						{#if state === 'next'}<ellipse
								class="plat__pulse"
								cx="60"
								cy="38"
								rx="56"
								ry="25"
							/>{/if}
					</svg>
					<span class="node__art"
						><LessonArt icon={topic.icon} size={72} float={state === 'next'} /></span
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
		max-width: var(--rt-width-narrow);
		margin: 0 auto;
	}
	.dock {
		position: sticky;
		bottom: calc(var(--app-bottom-space, 0px) + var(--rt-space-3));
		z-index: calc(var(--rt-z-raised) + 1);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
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
		translate: -50% -3.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		width: 9rem;
	}
	.node__button {
		--top: color-mix(in srgb, var(--rt-on-cta) 86%, var(--rt-map-ramp-start));
		--side: color-mix(in srgb, var(--rt-map-ramp-start) 55%, var(--rt-gold-5));
		--ring: color-mix(in srgb, var(--rt-map-ramp-start) 70%, var(--rt-on-cta));
		--well: var(--rt-on-cta);
		position: relative;
		display: grid;
		place-items: end center;
		width: 7.5rem;
		height: 7rem;
		border-radius: var(--rt-radius-squircle-24);
		text-decoration: none;
		transition: scale var(--rt-motion) var(--rt-motion-ease);
	}
	.node--done .node__button {
		--top: color-mix(in srgb, var(--rt-up) 70%, var(--rt-on-cta));
		--side: color-mix(in srgb, var(--rt-up) 70%, var(--rt-gold-5));
		--ring: var(--rt-up);
		--well: color-mix(in srgb, var(--rt-up) 30%, var(--rt-on-cta));
	}
	.node--next .node__button {
		--top: color-mix(in srgb, var(--rt-blue) 75%, var(--rt-on-cta));
		--side: color-mix(in srgb, var(--rt-blue) 70%, var(--rt-gold-5));
		--ring: var(--rt-blue);
		--well: color-mix(in srgb, var(--rt-blue) 12%, var(--rt-on-cta));
	}
	.plat {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		overflow: visible;
	}
	.plat__top {
		fill: var(--top);
	}
	.plat__side {
		fill: var(--side);
	}
	.plat__ring {
		fill: var(--ring);
	}
	.plat__well {
		fill: var(--well);
	}
	.plat__glow {
		fill: color-mix(in srgb, var(--rt-blue) 55%, transparent);
		filter: blur(0.75rem);
	}
	.plat__pulse {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 3;
		transform-box: fill-box;
		transform-origin: center;
		opacity: 0;
	}
	.node--next {
		isolation: isolate;
	}
	.node--next::before {
		content: '';
		position: absolute;
		top: -2.5rem;
		left: 50%;
		translate: -50% 0;
		width: 12rem;
		height: 12rem;
		border-radius: var(--rt-radius-pill);
		background: radial-gradient(
			closest-side,
			color-mix(in srgb, var(--rt-blue) 26%, transparent),
			transparent
		);
		pointer-events: none;
		z-index: -1;
	}
	.node__art {
		position: absolute;
		left: 50%;
		bottom: 1.75rem;
		translate: -50% 0;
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
	@media (hover: hover) {
		.node--later .node__button:hover .node__art {
			filter: none;
			opacity: 1;
		}
	}
	@media (hover: hover) {
		.node__button:hover {
			scale: 1.06;
		}
	}
	.node__button:active .node__art {
		translate: -50% 0.25rem;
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
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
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
	@media (hover: hover) {
		.node__read:hover {
			text-decoration: underline;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.trail {
			animation: draw var(--rt-motion-slow) var(--rt-motion-ease-out) var(--rt-motion) backwards;
		}
		.node {
			animation: pop-in var(--rt-motion-slow) var(--rt-motion-ease)
				calc(var(--i) * var(--rt-motion-press)) backwards;
		}
		.plat__pulse {
			animation: ripple var(--rt-motion-slow) ease-out infinite;
		}
		.node__start {
			animation: bob var(--rt-motion-slow) ease-in-out infinite;
		}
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
