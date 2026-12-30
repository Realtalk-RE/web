<script>
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { hydrateProgress, isDone, lessonKey } from './progress.svelte.js';
	import { play } from '#lib/feedback/sound.js';
	import LessonArt from './iso/LessonArt.svelte';
	import LessonDock from './LessonDock.svelte';

	let {
		subjectId = '',
		topics = [],
		readHref,
		loading = 0,
		label = 'Lessons',
		current,
		query = '',
		dock = true,
		rise = false
	} = $props();

	const SWAY = [0, 1, 1.4, 1, 0, -1, -1.4, -1];
	const ROW = 10;
	const LANE = [40, 32, 24, 32];
	const laneOf = (i) => `${LANE[i % LANE.length]}%`;
	let ready = $state(false);

	onMount(() => {
		hydrateProgress();
		ready = true;
	});

	const subjectOf = (topic) => topic.subjectId ?? subjectId;
	const keyOf = (topic) => lessonKey(subjectOf(topic), topic.id);
	const hrefOf = (topic) => `/learn/play/${keyOf(topic)}${query}`;

	const done = $derived(
		ready ? topics.map((t) => isDone(subjectOf(t), t.id)) : topics.map(() => false)
	);
	const doneCount = $derived(done.filter(Boolean).length);
	const firstOpen = $derived(done.indexOf(false));
	const nextIndex = $derived(
		current === undefined ? firstOpen : topics.findIndex((topic) => keyOf(topic) === current)
	);
	const xOf = (i) => 50 + SWAY[i % SWAY.length] * 18;
	const slotOf = (i) => (rise ? rows - 1 - i : i);
	const yOf = (i) => (slotOf(i) + 0.5) * ROW;
	const roomOf = (i) => 2 * Math.min(xOf(i), 100 - xOf(i));

	function curve(count) {
		let d = `M ${xOf(0)},${yOf(0)}`;
		for (let i = 1; i < count; i++) {
			const midY = (yOf(i - 1) + yOf(i)) / 2;
			d += ` C ${xOf(i - 1)},${midY} ${xOf(i)},${midY} ${xOf(i)},${yOf(i)}`;
		}
		return d;
	}

	const rows = $derived(loading || topics.length);
	const fullPath = $derived(curve(rows));
	const reached = $derived(
		firstOpen === -1 ? topics.length : firstOpen === nextIndex ? firstOpen + 1 : firstOpen
	);
	const progressPath = $derived(curve(reached));
</script>

<div class="path-wrap">
	<ol
		class="path"
		style:--rows={rows}
		aria-label={label}
		aria-hidden={loading ? 'true' : undefined}
	>
		<svg
			class="path__line"
			viewBox="0 0 100 {rows * ROW}"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={fullPath} class="track" />
			{#if reached > 1}<path d={progressPath} class="trail" pathLength="1" />{/if}
		</svg>

		{#each { length: loading }, i (i)}
			<li
				class="node"
				style:--x="{xOf(i)}%"
				style:--lane={laneOf(i)}
				style:--y={slotOf(i)}
				style:--i={i}
			>
				<span class="node__button"><Skeleton kind="block" width="7.5rem" height="4.75rem" /></span>
				<span class="node__label"><Skeleton width="7rem" /></span>
			</li>
		{/each}
		{#each topics as topic, i (keyOf(topic))}
			{@const state = done[i] ? 'done' : i === nextIndex ? 'next' : 'later'}
			<li
				class="node node--{state}"
				style:--x="{xOf(i)}%"
				style:--lane={laneOf(i)}
				style:--y={slotOf(i)}
				style:--i={i}
				style:--room="{roomOf(i)}cqi"
			>
				<a
					class="node__button"
					href={hrefOf(topic)}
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
						{#if state === 'next'}<ellipse
								class="plat__halo"
								cx="60"
								cy="40"
								rx="68"
								ry="36"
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

	{#if ready && dock && nextIndex !== -1}
		{@const next = topics[nextIndex]}
		<LessonDock name={next.name} icon={next.icon} href={hrefOf(next)} started={doneCount > 0} />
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
	.path {
		--row: 12.5rem;
		container-type: inline-size;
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
	.plat__halo {
		display: none;
		fill: none;
		stroke: color-mix(in srgb, var(--rt-blue) 70%, var(--rt-paper));
		stroke-width: 6;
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
		box-sizing: border-box;
		width: max-content;
		max-width: calc(var(--room, 100%) + 2 * var(--rt-gutter));
		white-space: nowrap;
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
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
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
	@media (max-width: 767px) {
		.path {
			--row: 9.5rem;
			--disc: 5rem;
		}
		.path__line,
		.node__start,
		.node--next::before,
		.node--done .node__art,
		.node--later .node__art,
		.plat__glow {
			display: none;
		}
		.plat__halo {
			display: block;
		}
		.node {
			left: calc(var(--lane) - var(--disc) / 2);
			right: 0;
			top: calc((var(--i) + 0.5) * var(--row));
			translate: 0 -50%;
			flex-direction: row;
			gap: var(--rt-space-4);
			width: auto;
		}
		.node__button {
			flex: none;
			width: var(--disc);
			height: calc(var(--disc) * 0.63);
		}
		.node__button :global(.rt-skeleton) {
			max-width: 100%;
			max-height: 100%;
		}
		.node--later .node__button {
			--top: var(--rt-line);
			--side: color-mix(in srgb, var(--rt-ink-2) 55%, var(--rt-paper));
			--ring: var(--rt-bar-muted);
			--well: var(--rt-line);
		}
		.node--done .node__button {
			--top: color-mix(in srgb, var(--rt-blue) 55%, var(--rt-on-cta));
			--side: var(--rt-map-ramp-end);
			--ring: color-mix(in srgb, var(--rt-blue) 35%, var(--rt-on-cta));
			--well: color-mix(in srgb, var(--rt-blue) 75%, var(--rt-on-cta));
		}
		.node--next .node__button {
			--side: var(--rt-map-ramp-end);
		}
		.node--next .node__label {
			margin-left: var(--rt-space-2);
		}
		.node__art {
			bottom: 1.5rem;
		}
		.node__art :global(svg) {
			width: 3.5rem;
			height: 3.5rem;
		}
		.node__check {
			right: auto;
			left: 50%;
			bottom: auto;
			top: 42%;
			translate: -50% -50%;
			background: none;
			color: var(--rt-on-cta);
			box-shadow: none;
		}
		.node__label {
			flex: 1;
			width: auto;
			min-width: 0;
			max-width: none;
			padding: 0;
			background: none;
			white-space: normal;
			align-items: flex-start;
			text-align: left;
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.node__label b {
			font-weight: 400;
			color: var(--rt-ink-2);
		}
		.node--next .node__label b {
			color: var(--rt-ink);
			font-weight: 600;
		}
		.node__read {
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
			padding-block: var(--rt-space-1);
		}
	}
</style>
