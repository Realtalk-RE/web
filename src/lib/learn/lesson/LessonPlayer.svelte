<script module>
	import { createDirector } from '#lib/characters/director.js';

	const direct = createDirector();
</script>

<script>
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import Button from '#lib/components/Button/Button.svelte';
	import Character from '#lib/components/Character/Character.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { burst } from '#lib/components/Confetti/Confetti.svelte';
	import LearnPart from './parts/LearnPart.svelte';
	import ChoicePart from './parts/ChoicePart.svelte';
	import OrderPart from './parts/OrderPart.svelte';
	import MatchPart from './parts/MatchPart.svelte';
	import GoalPart from './parts/GoalPart.svelte';
	import SortPart from './parts/SortPart.svelte';
	import LessonDone from './LessonDone.svelte';
	import { MOMENT_MOODS } from '#lib/characters/director.js';
	import { isMuted, play, setMuted } from '#lib/feedback/sound.js';
	import { finishLesson, hydrateProgress, progress, saveStep } from './progress.svelte.js';

	let { lesson, exitHref } = $props();

	const XP_FIRST_TRY = 15;
	const XP_RETRY = 5;
	const SETTLE_MS = 2500;
	const PARTS = {
		learn: LearnPart,
		choice: ChoicePart,
		order: OrderPart,
		match: MatchPart,
		goal: GoalPart,
		sort: SortPart
	};

	let index = $state(0);
	let status = $state('idle');
	let ready = $state(false);
	let checking = $state(false);
	let mistakes = $state(0);
	let xp = $state(0);
	let gained = $state(0);
	let correctCount = $state(0);
	let questionCount = $state(0);
	let finished = $state(null);
	let muted = $state(false);
	let part = $state();
	let tray = $state();
	let xpBadge = $state();
	let david = $state(null);
	let settling;

	const step = $derived(lesson.steps[index]);
	const Part = $derived(PARTS[step.kind]);
	const isLearn = $derived(step.kind === 'learn');
	const lastStep = $derived(index === lesson.steps.length - 1);
	const trayTitle = $derived.by(() => {
		if (status === 'wrong') return 'Not quite';
		if (status === 'shown') return 'Here’s the answer';
		return mistakes === 0 ? 'Correct!' : 'Got it!';
	});

	onMount(() => {
		hydrateProgress();
		muted = isMuted();
		return () => clearTimeout(settling);
	});

	function showDavid(moment) {
		clearTimeout(settling);
		david = direct(moment, { avoid: trayTitle });
		if (david) settling = setTimeout(() => (david.mood = MOMENT_MOODS.idle), SETTLE_MS);
	}

	function dismissDavid() {
		clearTimeout(settling);
		david = null;
	}

	function toggleSound() {
		muted = !muted;
		setMuted(muted);
		if (!muted) play('tap');
	}

	function onready(value) {
		ready = value;
	}

	function award(amount) {
		if (!amount) return;
		xp += amount;
		gained = amount;
		play('xp');
		setTimeout(() => (gained = 0), 900);
	}

	async function check() {
		if (checking) return;
		if (isLearn) {
			const result = part.check();
			if (result === 'more') return;
			advance();
			return;
		}
		checking = true;
		const right = await part.check();
		checking = false;
		if (right) {
			status = 'right';
			showDavid(mistakes === 0 ? 'correct' : 'correctAfterRetry');
			play('correct');
			if (mistakes === 0) correctCount += 1;
			questionCount += 1;
			award(mistakes === 0 ? XP_FIRST_TRY : XP_RETRY);
			queueMicrotask(() => tray && burst(tray.querySelector('.tray__icon'), { count: 18 }));
		} else {
			status = 'wrong';
			showDavid('wrong');
			mistakes += 1;
			play('wrong');
		}
	}

	function dontKnow() {
		part.reveal?.();
		status = 'shown';
		showDavid('shown');
		questionCount += 1;
		play('pick');
	}

	function tryAgain() {
		dismissDavid();
		status = 'idle';
		play('tap');
	}

	function advance() {
		dismissDavid();
		if (lastStep) {
			finish();
			return;
		}
		play('next');
		index += 1;
		saveStep(lesson.subjectId, lesson.topicId, index, lesson.steps.length);
		status = 'idle';
		ready = false;
		mistakes = 0;
	}

	function finish() {
		const { streak } = finishLesson(lesson.subjectId, lesson.topicId, xp);
		finished = {
			xp,
			streak,
			correct: correctCount,
			questions: questionCount,
			total: progress.xp,
			david: direct('streak', { days: streak })
		};
		play('complete');
	}

	function onkeydown(event) {
		if (
			event.key !== 'Enter' ||
			finished ||
			event.target.closest('input, a, .rt-button, [role="button"]')
		)
			return;
		if (status === 'idle' && (isLearn || ready)) check();
		else if (status === 'right' || status === 'shown') advance();
	}

	function onmistake() {
		mistakes += 1;
	}
</script>

<svelte:window {onkeydown} />

<div class="player">
	<header class="player__bar">
		<Button variant="ghost" shape="circle" size="compact" href={exitHref} aria-label="Close lesson">
			<Icon name="x" size={22} />
		</Button>
		<ol class="player__dots" aria-label="Step {index + 1} of {lesson.steps.length}">
			{#each lesson.steps, i (i)}
				<li class:done={i < index || finished} class:now={i === index && !finished}></li>
			{/each}
		</ol>
		<div class="player__meta">
			<span class="player__xp" bind:this={xpBadge} class:pop={gained > 0} aria-label="{xp} XP">
				{xp}
				<span class="player__star"><Icon name="star" size={20} weight="fill" /></span>
				{#if gained}<span class="player__gain" aria-hidden="true">+{gained}</span>{/if}
			</span>
			<Button
				variant="ghost"
				shape="circle"
				size="compact"
				aria-label={muted ? 'Turn sound on' : 'Turn sound off'}
				aria-pressed={!muted}
				onclick={toggleSound}
			>
				<Icon name={muted ? 'mute' : 'bell'} size={20} />
			</Button>
		</div>
	</header>

	<main class="player__stage">
		{#if finished}
			<LessonDone {lesson} result={finished} {exitHref} />
		{:else}
			{#key index}
				<section class="player__step" in:fly={{ x: 48, duration: 360, opacity: 0 }}>
					<p class="player__prompt">
						<b>{step.title}</b>
						{#if step.prompt}<span> {step.prompt}</span>{/if}
					</p>
					<Part
						bind:this={part}
						{step}
						{status}
						{onready}
						{onmistake}
						seed="{lesson.subjectId}/{lesson.topicId}/{index}"
					/>
				</section>
			{/key}

			{#if status === 'idle'}
				<footer class="player__foot">
					{#if isLearn}
						<Button variant="primary" onclick={check}>Continue</Button>
					{:else}
						<Button variant="outline" onclick={dontKnow} disabled={checking}>I don’t know</Button>
						<Button variant="primary" onclick={check} disabled={!ready || checking}>
							{checking ? 'Checking…' : 'Check'}
						</Button>
					{/if}
				</footer>
			{:else}
				<div
					class="tray tray--{status}"
					bind:this={tray}
					role="status"
					in:fly={{ y: 64, duration: 380, opacity: 0 }}
				>
					<div class="tray__head">
						{#if david}<Character mood={david.mood} size={48} />{/if}
						<span class="tray__icon" aria-hidden="true">
							<Icon
								name={status === 'right' ? 'check' : status === 'wrong' ? 'x' : 'info'}
								size={20}
								stroke={3}
							/>
						</span>
						<b>{trayTitle}</b>
					</div>
					{#if david?.line}<p class="tray__line">{david.line}</p>{/if}
					{#if step.explain && status !== 'wrong'}<p class="tray__why">{step.explain}</p>{/if}
					{#if status === 'wrong' && (step.hint || !david?.line)}<p class="tray__why">
							{step.hint ?? 'Take another look and try again.'}
						</p>{/if}
					<div class="tray__actions">
						{#if status === 'wrong'}
							<Button variant="outline" onclick={dontKnow}>Show me</Button>
							<Button variant="primary" onclick={tryAgain}>Try again</Button>
						{:else}
							<Button variant="primary" onclick={advance}>{lastStep ? 'Finish' : 'Continue'}</Button
							>
						{/if}
					</div>
				</div>
			{/if}
		{/if}
	</main>
</div>

<style>
	.player {
		position: fixed;
		inset: 0;
		z-index: var(--rt-z-overlay);
		display: flex;
		flex-direction: column;
		background: var(--rt-screen);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		overflow-y: auto;
	}
	.player__bar {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-gutter);
	}
	.player__dots {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		gap: var(--rt-space-1);
	}
	.player__dots li {
		width: 0.625rem;
		height: 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		transition:
			width var(--rt-motion-slow) var(--rt-motion-ease),
			background-color var(--rt-motion) ease;
	}
	.player__dots li.done {
		background: var(--rt-up);
	}
	.player__dots li.now {
		width: 1.5rem;
		background: var(--rt-ink-2);
	}
	.player__meta {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		gap: var(--rt-space-1);
	}
	.player__xp {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
	}
	.player__star {
		display: grid;
		color: var(--rt-gold-3);
	}
	.player__gain {
		position: absolute;
		right: 0;
		top: 0;
		color: var(--rt-gold-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		pointer-events: none;
	}
	.player__stage {
		flex: 1;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--rt-width-max);
		margin: 0 auto;
		box-sizing: border-box;
		padding: 0 var(--rt-gutter) var(--rt-gutter);
	}
	.player__step {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		width: 100%;
		max-width: var(--rt-width-read);
		margin: 0 auto;
		padding: var(--rt-space-6) 0;
	}
	.player__prompt {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 400;
		text-wrap: pretty;
	}
	.player__prompt b {
		font-weight: 600;
	}
	.player__foot,
	.tray__actions {
		display: flex;
		justify-content: center;
		gap: var(--rt-space-3);
	}
	.player__foot {
		position: sticky;
		bottom: 0;
		padding: var(--rt-space-4) 0;
		background: var(--rt-screen);
	}
	.player__foot :global(.rt-button),
	.tray__actions :global(.rt-button) {
		flex: 1;
	}
	.player__foot :global(.rt-button) {
		max-width: 18rem;
	}
	.tray {
		position: sticky;
		bottom: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
		max-width: var(--rt-width-read);
		margin: 0 auto;
		box-sizing: border-box;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		border: 2px solid var(--rt-line);
	}
	.tray--right {
		border-color: var(--rt-up);
		background: color-mix(in srgb, var(--rt-up) 8%, var(--rt-paper));
	}
	.tray--wrong {
		border-color: var(--rt-error);
	}
	.tray__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.tray__head b {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.tray__icon {
		display: grid;
		flex: none;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
		color: var(--rt-on-cta);
	}
	.tray--right .tray__icon {
		background: var(--rt-up);
	}
	.tray--wrong .tray__icon {
		background: var(--rt-error);
	}
	.tray--right b {
		color: var(--rt-up);
	}
	.tray__line {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.tray__why {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	@media (min-width: 768px) {
		.player__stage {
			border: 1px solid var(--rt-line);
			border-radius: var(--rt-radius-squircle-40);
			corner-shape: var(--rt-corner-shape);
			background: var(--rt-paper);
			margin-bottom: var(--rt-space-5);
			width: calc(100% - 2 * var(--rt-gutter));
		}
		.player__foot {
			background: var(--rt-paper);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.pop .player__star {
			animation: spin-pop var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.player__gain {
			animation: float-up var(--rt-motion-slow) var(--rt-motion-ease-out) forwards;
		}
		.tray--right .tray__icon {
			animation: stamp var(--rt-motion-slow) var(--rt-motion-ease);
		}
		.tray--wrong {
			animation: shake var(--rt-motion-slow) ease;
		}
	}
	@keyframes spin-pop {
		50% {
			scale: 1.6;
			rotate: 72deg;
		}
	}
	@keyframes float-up {
		from {
			translate: 0 0;
			opacity: 1;
		}
		to {
			translate: 0 -1.5rem;
			opacity: 0;
		}
	}
	@keyframes stamp {
		from {
			scale: 0.2;
			rotate: -40deg;
		}
	}
	@keyframes shake {
		20% {
			translate: -6px 0;
		}
		40% {
			translate: 5px 0;
		}
		60% {
			translate: -3px 0;
		}
	}
</style>
