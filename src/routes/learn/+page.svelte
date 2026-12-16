<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CourseGroup from '#lib/components/CourseGroup/CourseGroup.svelte';
	import CourseRow from '#lib/components/CourseRow/CourseRow.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import { hydrateProgress, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { onMount } from 'svelte';
	import { GROUPS, PATHS } from '#lib/learn/subjects.js';
	import {
		HOST_NAME,
		briefing,
		greeting,
		setSound,
		sfx,
		soundOn,
		speak,
		stopVoice
	} from '#lib/learn/host.js';

	/** Old tab names that still work in links. */
	const TAB_ALIASES = { markets: 'economy' };
	const active = $derived(
		GROUPS.find(
			(g) =>
				g.id === (TAB_ALIASES[page.url.searchParams.get('tab')] ?? page.url.searchParams.get('tab'))
		) ?? GROUPS[0]
	);
	const activeIndex = $derived(GROUPS.indexOf(active));
	const topicCount = $derived(
		active.items.reduce((n, s) => n + (Number.parseInt(s.note, 10) || 0), 0)
	);
	const pad = (n) => String(n).padStart(2, '0');

	/** ATLAS reads a tab in the course-path shape: name, note and subjects. */
	const brief_of = (g) =>
		briefing(
			{ name: g.label, note: g.intro.replace(/\.$/, ''), subjects: g.items },
			GROUPS.indexOf(g),
			GROUPS.length
		);

	/** Learning mode: Jason's course paths, with each subject's progress. */
	let ready = $state(false);
	function shareOf(subject) {
		if (!subject.topics.length) return null;
		if (!ready) return 0;
		const total = subject.topics.reduce((sum, t) => sum + lessonShare(subject.id, t.id), 0);
		return total / subject.topics.length;
	}
	function actionFor(share) {
		if (share === null || share === 0) return 'Start';
		return share >= 1 ? 'Review' : 'Continue';
	}

	const MODE_KEY = 'rt-learn-mode';
	let mode = $state('training');

	function setMode(next) {
		if (next === mode) return;
		mode = next;
		try {
			localStorage.setItem(MODE_KEY, next);
		} catch {
			/* private mode: lasts for this visit */
		}
		if (next === 'learning') {
			clearInterval(typer);
			stopVoice();
			speaking = false;
		} else {
			if (sound) sfx.online();
			brief(brief_of(active), active.id);
		}
	}

	let sound = $state(false);
	let speaking = $state(false);
	let typed = $state('');
	let reduceMotion = false;
	let typer;

	/** Type a line out, and say it when sound is on. */
	function brief(text, id) {
		clearInterval(typer);
		if (reduceMotion) typed = text;
		else {
			typed = '';
			let i = 0;
			typer = setInterval(() => {
				i += 2;
				typed = text.slice(0, i);
				if (i >= text.length) clearInterval(typer);
			}, 18);
		}
		if (sound) {
			speak(text, {
				id,
				onstart: () => (speaking = true),
				onend: () => (speaking = false)
			});
		}
	}

	onMount(() => {
		hydrateProgress();
		ready = true;
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		sound = soundOn();
		try {
			if (localStorage.getItem(MODE_KEY) === 'learning') mode = 'learning';
		} catch {
			/* keep the default */
		}
		if (mode === 'learning') return () => stopVoice();
		if (page.url.searchParams.get('tab')) brief(brief_of(active), active.id);
		else brief(greeting(), 'greeting');
		return () => {
			clearInterval(typer);
			stopVoice();
		};
	});

	function toggleSound() {
		sound = !sound;
		setSound(sound);
		if (sound) {
			sfx.online();
			setTimeout(() => brief(greeting(), 'greeting'), 350);
		} else {
			speaking = false;
		}
	}

	function pick(event, id) {
		event.preventDefault();
		if (id === active.id) return;
		if (sound) sfx.open();
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true }).then(() =>
			brief(brief_of(active), active.id)
		);
	}

	const hover = () => sound && sfx.hover();
	const click = () => sound && sfx.click();
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: where to start, construction, markets, strategies, deal analysis, the fundamentals and the services that support your rentals."
/>

{#snippet modeSwitch()}
	<div class="mode-pick" role="group" aria-label="How do you want to learn?">
		<div class="mode-pick__row">
			<button
				type="button"
				class="mode-pick__side"
				class:mode-pick__side--on={mode === 'training'}
				onclick={() => setMode('training')}>Training mode</button
			>
			<button
				type="button"
				role="switch"
				class="mode-pill"
				class:mode-pill--right={mode === 'learning'}
				aria-checked={mode === 'learning'}
				aria-label="Learning mode"
				onclick={() => setMode(mode === 'training' ? 'learning' : 'training')}
			>
				<span class="mode-pill__knob"></span>
			</button>
			<button
				type="button"
				class="mode-pick__side"
				class:mode-pick__side--on={mode === 'learning'}
				onclick={() => setMode('learning')}>Learning mode</button
			>
		</div>
	</div>
{/snippet}

<PageSheet
	title="Learn"
	intro={mode === 'learning'
		? 'Pick a path: David’s books, investing strategies, financing, negotiating, how houses are built, or where to invest.'
		: 'Pick a section, then a subject to dig into.'}
>
	{#snippet action()}
		<Button href="/learn/training" variant="secondary" size="small">Start training</Button>
	{/snippet}

	{@render modeSwitch()}

	{#if mode === 'learning'}
		<div class="paths">
			{#each PATHS as path (path.id)}
				<CourseGroup title={path.name} note={path.note}>
					{#snippet mark()}<LessonArt icon={path.icon} size={64} still />{/snippet}
					{#each path.subjects as subject (subject.id)}
						{@const share = shareOf(subject)}
						<CourseRow
							name={subject.name}
							detail={subject.note}
							href={subject.href}
							progress={share}
							action={actionFor(share)}
						>
							{#snippet mark()}<LessonArt icon={subject.icon} size={48} still />{/snippet}
						</CourseRow>
					{/each}
				</CourseGroup>
			{/each}
		</div>
	{:else}
		<div class="hud">
			<div class="hud__grid" aria-hidden="true"></div>

			<div class="hud__status" aria-hidden="true">
				<span class="hud__dot"></span>
				<span>TRAINING SYSTEM ONLINE</span>
				<span class="hud__rule"></span>
				<span>{pad(GROUPS.length)} SECTIONS</span>
			</div>

			<div class="host" class:host--speaking={speaking}>
				<div class="host__orb" aria-hidden="true">
					<span class="host__core"></span>
					<span class="host__wave">
						{#each [0, 1, 2, 3, 4] as b (b)}<i style:--b={b}></i>{/each}
					</span>
				</div>
				<div class="host__body">
					<p class="host__name">{HOST_NAME} <span>· TRAINING CO-PILOT</span></p>
					<p class="host__line" aria-live="polite">
						{typed}<span class="host__caret" aria-hidden="true"></span>
					</p>
				</div>
				<button
					type="button"
					class="host__sound"
					aria-pressed={sound}
					onclick={toggleSound}
					title={sound ? 'Turn sound off' : 'Turn sound on'}
				>
					<Icon name={sound ? 'waves' : 'mute'} size={18} />
					<span>{sound ? 'Sound on' : 'Sound off'}</span>
				</button>
			</div>

			<nav class="hud-tabs" aria-label="Learn sections">
				{#each GROUPS as g, i (g.id)}
					<a
						href="?tab={g.id}"
						class="hud-tab"
						aria-current={g.id === active.id ? 'page' : undefined}
						onclick={(e) => pick(e, g.id)}
						onpointerenter={hover}
					>
						<span class="hud-tab__index">{pad(i + 1)}</span>
						<span class="hud-tab__icon"><Icon name={g.icon} size={18} /></span>
						<span class="hud-tab__label">{g.label}</span>
					</a>
				{/each}
			</nav>

			<section class="hud-panel" aria-label={active.label}>
				<header class="hud-panel__head">
					<div class="hud-reticle" aria-hidden="true">
						<span class="hud-reticle__ring"></span>
						<span class="hud-reticle__ring hud-reticle__ring--inner"></span>
						<span class="hud-reticle__icon"><Icon name={active.icon} size={26} /></span>
					</div>
					<div class="hud-panel__text">
						<p class="hud-panel__kicker">SECTION {pad(activeIndex + 1)} / {pad(GROUPS.length)}</p>
						<h2 class="hud-panel__title">{active.label}</h2>
						<p class="hud-panel__intro">{active.intro}</p>
					</div>
					<dl class="hud-panel__stats">
						<div>
							<dt>Subjects</dt>
							<dd>{pad(active.items.length)}</dd>
						</div>
						{#if topicCount}
							<div>
								<dt>Topics</dt>
								<dd>{pad(topicCount)}</dd>
							</div>
						{/if}
					</dl>
				</header>

				<ul class="hud-cards">
					{#each active.items as s, i (s.id)}
						<li>
							<a class="hud-card" href={s.href} onpointerenter={hover} onclick={click}>
								<span class="hud-card__index">MOD {pad(i + 1)}</span>
								<span class="hud-card__icon"><Icon name={s.icon} size={22} /></span>
								<span class="hud-card__name">{s.name}</span>
								<span class="hud-card__note">{s.note}</span>
								<span class="hud-card__go" aria-hidden="true"
									><Icon name="arrow-right" size={18} /></span
								>
							</a>
						</li>
					{/each}
				</ul>
			</section>
		</div>
	{/if}
</PageSheet>

<style>
	.hud {
		--hud-green: #5aaec4;
		--hud-bg: #050b16;
		--hud-bg-2: #0a1628;
		--hud-cyan: #3d9bff;
		--hud-cyan-dim: rgba(61, 155, 255, 0.22);
		--hud-cyan-faint: rgba(61, 155, 255, 0.08);
		--hud-text: #e6f6ff;
		--hud-text-2: #8fb3c7;
		--hud-mono: ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;

		position: relative;
		isolation: isolate;
		overflow: hidden;
		padding: var(--rt-space-5);
		border-radius: 1.25rem;
		border: 1px solid var(--hud-cyan-dim);
		background:
			radial-gradient(120% 80% at 50% -10%, rgba(61, 155, 255, 0.14), transparent 60%),
			linear-gradient(180deg, var(--hud-bg-2), var(--hud-bg));
		color: var(--hud-text);
		font-family: var(--rt-font-family);
		box-shadow:
			0 0 0 1px rgba(0, 0, 0, 0.4),
			0 24px 60px -30px rgba(61, 155, 255, 0.35);
	}
	.hud__grid {
		position: absolute;
		inset: 0;
		z-index: -1;
		background-image:
			linear-gradient(var(--hud-cyan-faint) 1px, transparent 1px),
			linear-gradient(90deg, var(--hud-cyan-faint) 1px, transparent 1px);
		background-size: 32px 32px;
		mask-image: radial-gradient(ellipse at top, #000 30%, transparent 80%);
	}

	.hud__status {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		margin-bottom: var(--rt-space-4);
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.18em;
		color: var(--hud-text-2);
	}
	.hud__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--hud-cyan);
		box-shadow: 0 0 10px var(--hud-cyan);
		animation: hud-pulse var(--rt-motion-slow) ease-in-out infinite;
	}
	.hud__rule {
		flex: 1;
		height: 1px;
		background: linear-gradient(90deg, var(--hud-cyan-dim), transparent);
	}

	/* Learning mode: the site's standard white look */
	.mode-pick {
		--pill: #5aaec4;
		--pill-bright: #6fd3ee;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin: 0 auto var(--rt-space-5, var(--rt-space-5));
		font-family: var(--rt-font-family);
	}
	.paths {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
		height: fit-content;
	}
	@media (min-width: 1024px) {
		.paths {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.mode-pick__row {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-5);
	}
	.mode-pick__side {
		border: 0;
		background: none;
		padding: 0.5rem 0.25rem;
		font: inherit;
		font-size: var(--rt-body-size);
		font-weight: 600;
		color: var(--rt-ink-2, #6b7280);
		cursor: pointer;
		transition: color var(--rt-motion);
	}
	.mode-pick__side--on {
		color: var(--pill);
		font-weight: 600;
	}
	.mode-pill {
		position: relative;
		flex: none;
		width: 1.875rem;
		height: 0.9375rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: linear-gradient(180deg, var(--pill-bright), var(--pill));
		box-shadow:
			0 0 0 1px rgba(111, 211, 238, 0.35),
			0 0 8px rgba(111, 211, 238, 0.75),
			inset 0 1px 2px rgba(255, 255, 255, 0.35);
		cursor: pointer;
		transition: box-shadow var(--rt-motion);
	}
	.mode-pill:hover {
		box-shadow:
			0 0 0 2px rgba(111, 211, 238, 0.5),
			0 0 12px rgba(111, 211, 238, 0.95),
			inset 0 1px 2px rgba(255, 255, 255, 0.35);
	}
	.mode-pill:focus-visible {
		outline: 3px solid var(--rt-ink);
		outline-offset: 4px;
	}
	.mode-pill__knob {
		position: absolute;
		top: 0.094rem;
		left: 0.094rem;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
		transition: transform var(--rt-motion) var(--rt-motion-ease);
	}
	.mode-pill--right .mode-pill__knob {
		transform: translateX(0.9375rem);
	}
	@media (max-width: 480px) {
		.mode-pick__side {
			font-size: var(--rt-body-size);
		}
		.mode-pick__row {
			gap: 0.75rem;
		}
	}

	/* Host */
	.host {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--rt-space-4);
		margin-bottom: var(--rt-space-4);
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 1px solid var(--hud-cyan-dim);
		background: linear-gradient(90deg, rgba(61, 155, 255, 0.12), rgba(5, 11, 22, 0.4) 70%);
		clip-path: polygon(
			14px 0,
			100% 0,
			100% calc(100% - 14px),
			calc(100% - 14px) 100%,
			0 100%,
			0 14px
		);
	}
	.host__orb {
		position: relative;
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		border-radius: 50%;
		border: 1px solid var(--hud-cyan-dim);
		background: radial-gradient(circle, rgba(61, 155, 255, 0.35), transparent 70%);
	}
	.host__core {
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #cfe6ff;
		box-shadow:
			0 0 10px var(--hud-cyan),
			0 0 24px var(--hud-cyan);
		animation: hud-pulse var(--rt-motion-slow) ease-in-out infinite;
	}
	.host__wave {
		position: absolute;
		inset: 0;
		display: none;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-1);
	}
	.host__wave i {
		width: 3px;
		height: 30%;
		border-radius: 2px;
		background: var(--hud-cyan);
		box-shadow: 0 0 6px var(--hud-cyan);
		animation: host-wave var(--rt-motion-slow) ease-in-out infinite;
		animation-delay: calc(var(--b) * -0.12s);
	}
	.host--speaking .host__core {
		display: none;
	}
	.host--speaking .host__wave {
		display: flex;
	}
	.host--speaking .host__orb {
		border-color: var(--hud-cyan);
		box-shadow: 0 0 18px rgba(61, 155, 255, 0.5);
	}
	.host__name {
		margin: 0;
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		letter-spacing: 0.24em;
		color: var(--hud-cyan);
		text-shadow: 0 0 8px rgba(61, 155, 255, 0.6);
	}
	.host__name span {
		font-weight: 400;
		color: var(--hud-text-2);
		text-shadow: none;
	}
	.host__line {
		min-height: 2.6em;
		margin: var(--rt-space-1) 0 0;
		font-size: var(--rt-body-size);
		line-height: 1.3;
		color: var(--hud-text);
	}
	.host__caret {
		display: inline-block;
		width: 0.5em;
		height: 1em;
		margin-left: 2px;
		vertical-align: -0.15em;
		background: var(--hud-cyan);
		animation: hud-pulse var(--rt-motion-slow) steps(1) infinite;
	}
	.host__sound {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 1px solid var(--hud-cyan-dim);
		background: transparent;
		color: var(--hud-text-2);
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			color var(--rt-motion) ease,
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.host__sound:hover {
		color: var(--hud-text);
		border-color: var(--hud-cyan);
	}
	.host__sound[aria-pressed='true'] {
		color: var(--hud-cyan);
		border-color: var(--hud-cyan);
		box-shadow: inset 0 0 12px rgba(61, 155, 255, 0.25);
	}
	.host__sound:focus-visible {
		outline: 2px solid var(--hud-cyan);
		outline-offset: 2px;
	}

	/* Tabs */
	.hud-tabs {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: var(--rt-space-2);
		margin-bottom: var(--rt-space-5);
	}
	.hud-tab {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-3) var(--rt-space-3);
		border: 1px solid var(--hud-cyan-dim);
		background: rgba(10, 22, 40, 0.6);
		color: var(--hud-text-2);
		text-decoration: none;
		clip-path: polygon(
			10px 0,
			100% 0,
			100% calc(100% - 10px),
			calc(100% - 10px) 100%,
			0 100%,
			0 10px
		);
		transition:
			color var(--rt-motion) ease,
			background-color 0.2s ease,
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.hud-tab__index {
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.2em;
		opacity: 0.6;
	}
	.hud-tab__icon {
		display: inline-flex;
	}
	.hud-tab__label {
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: 600;
		line-height: 1.25;
		letter-spacing: 0.02em;
		color: var(--hud-green);
		text-shadow: none;
	}
	.hud-tab::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 2px;
		background: var(--hud-cyan);
		transform: scaleX(0);
		transform-origin: left;
		transition: transform var(--rt-motion) ease;
	}
	.hud-tab:hover {
		color: var(--hud-text);
		border-color: rgba(61, 155, 255, 0.5);
		background: rgba(61, 155, 255, 0.06);
	}
	.hud-tab:focus-visible {
		outline: 2px solid var(--hud-cyan);
		outline-offset: 2px;
	}
	.hud-tab[aria-current='page'] .hud-tab__label {
		color: #a6d8ea;
		text-shadow: 0 0 10px rgba(90, 174, 196, 0.5);
	}
	.hud-tab[aria-current='page'] {
		color: var(--hud-cyan);
		border-color: var(--hud-cyan);
		background: linear-gradient(180deg, rgba(61, 155, 255, 0.18), rgba(61, 155, 255, 0.04));
		box-shadow: inset 0 0 18px rgba(61, 155, 255, 0.25);
		text-shadow: 0 0 8px rgba(61, 155, 255, 0.7);
	}
	.hud-tab[aria-current='page'] .hud-tab__icon {
		filter: drop-shadow(0 0 6px var(--hud-cyan));
	}
	.hud-tab[aria-current='page']::after {
		transform: scaleX(1);
		box-shadow: 0 0 12px var(--hud-cyan);
	}

	/* Panel */
	.hud-panel {
		position: relative;
		padding: var(--rt-space-5);
		border: 1px solid var(--hud-cyan-dim);
		background: rgba(5, 11, 22, 0.55);
	}
	.hud-panel::before,
	.hud-panel::after {
		content: '';
		position: absolute;
		width: 18px;
		height: 18px;
		border: 2px solid var(--hud-cyan);
		filter: drop-shadow(0 0 4px var(--hud-cyan));
	}
	.hud-panel::before {
		top: -1px;
		left: -1px;
		border-right: 0;
		border-bottom: 0;
	}
	.hud-panel::after {
		bottom: -1px;
		right: -1px;
		border-left: 0;
		border-top: 0;
	}
	.hud-panel__head {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--rt-space-5);
		margin-bottom: var(--rt-space-5);
		padding-bottom: var(--rt-space-5);
		border-bottom: 1px dashed var(--hud-cyan-dim);
	}
	.hud-reticle {
		position: relative;
		display: grid;
		place-items: center;
		width: 4.5rem;
		height: 4.5rem;
		color: var(--hud-cyan);
	}
	.hud-reticle__ring {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		border: 2px dashed rgba(61, 155, 255, 0.6);
		animation: hud-spin var(--rt-motion-slow) linear infinite;
	}
	.hud-reticle__ring--inner {
		inset: 8px;
		border: 1px solid rgba(61, 155, 255, 0.35);
		border-top-color: var(--hud-cyan);
		animation-duration: var(--rt-motion-slow);
	}
	.hud-reticle__icon {
		display: inline-flex;
		filter: drop-shadow(0 0 8px var(--hud-cyan));
	}
	.hud-panel__kicker {
		margin: 0;
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.2em;
		color: var(--hud-cyan);
	}
	.hud-panel__title {
		margin: var(--rt-space-1) 0 0;
		font-size: var(--rt-title-size);
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--hud-text);
	}
	.hud-panel__intro {
		margin: var(--rt-space-1) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--hud-text-2);
	}
	.hud-panel__stats {
		display: flex;
		gap: var(--rt-space-4);
		margin: 0;
	}
	.hud-panel__stats div {
		text-align: right;
	}
	.hud-panel__stats dt {
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--hud-text-2);
	}
	.hud-panel__stats dd {
		margin: 0;
		font-family: var(--hud-mono);
		font-size: var(--rt-display-size);
		font-weight: 600;
		color: var(--hud-cyan);
		text-shadow: 0 0 12px rgba(61, 155, 255, 0.6);
	}

	/* Subject cards */
	.hud-cards {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--rt-space-3);
	}
	.hud-card {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr auto;
		grid-template-areas:
			'index index index'
			'icon name go'
			'icon note go';
		column-gap: var(--rt-space-3);
		row-gap: 2px;
		height: 100%;
		padding: var(--rt-space-3) var(--rt-space-4) var(--rt-space-4);
		border: 1px solid var(--hud-cyan-dim);
		background: linear-gradient(135deg, rgba(61, 155, 255, 0.07), rgba(10, 22, 40, 0.4) 60%);
		color: var(--hud-text);
		text-decoration: none;
		clip-path: polygon(
			0 0,
			calc(100% - 14px) 0,
			100% 14px,
			100% 100%,
			14px 100%,
			0 calc(100% - 14px)
		);
		transition:
			border-color var(--rt-motion) ease,
			background-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.hud-card__index {
		grid-area: index;
		margin-bottom: var(--rt-space-2);
		font-family: var(--hud-mono);
		font-size: var(--rt-meta-size);
		letter-spacing: 0.2em;
		color: var(--hud-text-2);
	}
	.hud-card__icon {
		grid-area: icon;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 1px solid var(--hud-cyan-dim);
		border-radius: 50%;
		color: var(--hud-cyan);
	}
	.hud-card__name {
		grid-area: name;
		font-weight: 600;
		line-height: 1.3;
	}
	.hud-card__note {
		grid-area: note;
		font-size: var(--rt-meta-size);
		line-height: 1.4;
		color: var(--hud-text-2);
	}
	.hud-card__go {
		grid-area: go;
		align-self: center;
		display: inline-flex;
		color: var(--hud-cyan);
		opacity: 0.4;
		transition:
			opacity var(--rt-motion) ease,
			transform 0.2s ease;
	}
	.hud-card:hover {
		border-color: var(--hud-cyan);
		box-shadow: inset 0 0 24px rgba(61, 155, 255, 0.15);
	}
	.hud-card:hover .hud-card__icon {
		border-color: var(--hud-cyan);
		box-shadow: 0 0 12px rgba(61, 155, 255, 0.5);
	}
	.hud-card:hover .hud-card__go {
		opacity: 1;
		transform: translateX(3px);
	}
	.hud-card:focus-visible {
		outline: 2px solid var(--hud-cyan);
		outline-offset: 2px;
	}

	@keyframes hud-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes host-wave {
		50% {
			height: 75%;
		}
	}
	@keyframes hud-pulse {
		50% {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hud__dot,
		.hud-reticle__ring,
		.host__core,
		.host__wave i,
		.host__caret {
			animation: none;
		}
	}

	@media (max-width: 40rem) {
		.hud {
			padding: var(--rt-space-4);
		}
		.hud-tabs {
			display: flex;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.hud-tabs::-webkit-scrollbar {
			display: none;
		}
		.hud-tab {
			flex: none;
			min-width: 9rem;
		}
		.hud-panel {
			padding: var(--rt-space-4);
		}
		.host {
			grid-template-columns: auto 1fr;
		}
		.host__sound {
			grid-column: 1 / -1;
			justify-self: start;
		}
		.hud-panel__head {
			grid-template-columns: auto 1fr;
		}
		.hud-panel__stats {
			grid-column: 1 / -1;
		}
		.hud-panel__stats div {
			text-align: left;
		}
	}
</style>
