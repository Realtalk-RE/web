<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import FeedTabs from '#lib/components/FeedTabs/FeedTabs.svelte';
	import { onMount } from 'svelte';
	import { GROUPS } from '#lib/learn/subjects.js';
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
		GROUPS.find((g) => g.id === (TAB_ALIASES[page.url.searchParams.get('tab')] ?? page.url.searchParams.get('tab'))) ??
			GROUPS[0]
	);
	const activeIndex = $derived(GROUPS.indexOf(active));
	const topicCount = $derived(
		active.items.reduce((n, s) => n + (Number.parseInt(s.note, 10) || 0), 0)
	);
	const pad = (n) => String(n).padStart(2, '0');

	const MODE_KEY = 'rt-learn-mode';
	const MODES = [
		{
			id: 'training',
			label: 'Training mode',
			icon: 'navigation',
			note: 'Guided by ATLAS, with voice and missions'
		},
		{
			id: 'learning',
			label: 'Learning mode',
			icon: 'book',
			note: 'A simple, quiet page to read at your pace'
		}
	];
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
			brief(briefing(active, activeIndex, GROUPS.length), active.id);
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
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		sound = soundOn();
		try {
			if (localStorage.getItem(MODE_KEY) === 'learning') mode = 'learning';
		} catch {
			/* keep the default */
		}
		if (mode === 'learning') return () => stopVoice();
		if (page.url.searchParams.get('tab')) brief(briefing(active, activeIndex, GROUPS.length), active.id);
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

	function pickTab(id) {
		if (id === active.id) return;
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true });
	}

	function pick(event, id) {
		event.preventDefault();
		if (id === active.id) return;
		if (sound) sfx.open();
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true }).then(() =>
			brief(briefing(active, activeIndex, GROUPS.length), active.id)
		);
	}

	const hover = () => sound && sfx.hover();
	const click = () => sound && sfx.click();
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: where to start, construction, markets, strategies, deal analysis, the fundamentals and the services that support your rentals."
/>

<PageSheet title="Learn" intro="Pick a section, then a subject to dig into.">
	<div class="mode-pick">
		<p class="mode-pick__ask" id="mode-pick-ask">How do you want to learn? Switch any time.</p>
		<div class="mode-pick__row" role="group" aria-labelledby="mode-pick-ask">
			{#each MODES as m (m.id)}
				<button
					type="button"
					class="mode-pick__btn"
					class:mode-pick__btn--on={mode === m.id}
					aria-pressed={mode === m.id}
					onclick={() => setMode(m.id)}
				>
					<span class="mode-pick__icon"><Icon name={m.icon} size={24} /></span>
					<span class="mode-pick__text">
						<span class="mode-pick__label">{m.label}</span>
						<span class="mode-pick__note">{m.note}</span>
					</span>
					{#if mode === m.id}<span class="mode-pick__check"><Icon name="check" size={16} stroke={3} /></span>{/if}
				</button>
			{/each}
		</div>
	</div>

	{#if mode === 'learning'}
		<div class="plain">
			<div class="plain__tabs">
				<FeedTabs
					tabs={GROUPS.map((g) => ({ id: g.id, label: g.label }))}
					active={active.id}
					onchange={pickTab}
					label="Learn sections"
				/>
			</div>
			<p class="plain__intro">{active.intro}</p>
			<ul class="plain__subjects">
				{#each active.items as s (s.id)}
					<li>
						<CategoryTile icon={s.icon} label={s.name} count={s.note} href={s.href} />
					</li>
				{/each}
			</ul>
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
				<p class="host__line" aria-live="polite">{typed}<span class="host__caret" aria-hidden="true"></span></p>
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
							<span class="hud-card__go" aria-hidden="true"><Icon name="arrow-right" size={18} /></span>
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
		font-size: 0.6875rem;
		letter-spacing: 0.18em;
		color: var(--hud-text-2);
	}
	.hud__dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--hud-cyan);
		box-shadow: 0 0 10px var(--hud-cyan);
		animation: hud-pulse 2s ease-in-out infinite;
	}
	.hud__rule {
		flex: 1;
		height: 1px;
		background: linear-gradient(90deg, var(--hud-cyan-dim), transparent);
	}

	/* Learning mode: the site's standard white look */
	.mode-pick {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin: 0 auto var(--rt-space-6, 1.5rem);
		font-family: var(--rt-font-family);
	}
	.mode-pick__ask {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 600;
		color: var(--rt-ink);
		text-align: center;
	}
	.mode-pick__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
		width: 100%;
		max-width: 44rem;
	}
	.mode-pick__btn {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.875rem;
		min-height: 5rem;
		padding: 1rem 1.25rem;
		border: 2px solid var(--rt-line, #d9dde3);
		border-radius: 1.25rem;
		background: var(--rt-paper, #fff);
		color: var(--rt-ink);
		text-align: left;
		cursor: pointer;
		font: inherit;
		transition:
			border-color 0.15s,
			background 0.15s,
			box-shadow 0.15s,
			transform 0.15s;
	}
	.mode-pick__btn:hover {
		border-color: var(--rt-blue, #1a6cff);
		transform: translateY(-1px);
	}
	.mode-pick__btn:focus-visible {
		outline: 3px solid var(--rt-blue, #1a6cff);
		outline-offset: 3px;
	}
	.mode-pick__btn--on {
		border-color: var(--rt-blue, #1a6cff);
		background: var(--rt-blue, #1a6cff);
		color: #fff;
		box-shadow: 0 8px 24px rgba(26, 108, 255, 0.28);
	}
	.mode-pick__icon {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 0.875rem;
		background: var(--rt-wash, #eef1f5);
		color: var(--rt-blue, #1a6cff);
	}
	.mode-pick__btn--on .mode-pick__icon {
		background: rgba(255, 255, 255, 0.18);
		color: #fff;
	}
	.mode-pick__text {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}
	.mode-pick__label {
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.2;
	}
	.mode-pick__note {
		font-size: 0.9375rem;
		line-height: 1.35;
		opacity: 0.8;
	}
	.mode-pick__check {
		position: absolute;
		top: 0.625rem;
		right: 0.625rem;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: #fff;
		color: var(--rt-blue, #1a6cff);
	}
	@media (max-width: 560px) {
		.mode-pick__row {
			grid-template-columns: 1fr;
		}
	}
	.plain__tabs {
		overflow-x: auto;
		scrollbar-width: none;
		margin-bottom: var(--rt-space-4);
	}
	.plain__tabs::-webkit-scrollbar {
		display: none;
	}
	.plain__tabs :global(.rt-feed-tabs) {
		min-width: 46rem;
	}
	.plain__intro {
		margin: 0 0 var(--rt-space-4);
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.plain__subjects {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: var(--rt-space-4);
	}
	.plain__subjects :global(.rt-category-tile) {
		height: 100%;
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
		clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);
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
		animation: hud-pulse 2.4s ease-in-out infinite;
	}
	.host__wave {
		position: absolute;
		inset: 0;
		display: none;
		align-items: center;
		justify-content: center;
		gap: 3px;
	}
	.host__wave i {
		width: 3px;
		height: 30%;
		border-radius: 2px;
		background: var(--hud-cyan);
		box-shadow: 0 0 6px var(--hud-cyan);
		animation: host-wave 0.7s ease-in-out infinite;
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
		font-size: 0.75rem;
		font-weight: 700;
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
		animation: hud-pulse 1s steps(1) infinite;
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
		font-size: 0.6875rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			color 0.2s ease,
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
		clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
		transition:
			color 0.2s ease,
			background-color 0.2s ease,
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.hud-tab__index {
		font-family: var(--hud-mono);
		font-size: 0.625rem;
		letter-spacing: 0.2em;
		opacity: 0.6;
	}
	.hud-tab__icon {
		display: inline-flex;
	}
	.hud-tab__label {
		font-family: var(--rt-font-family);
		font-size: 0.9375rem;
		font-weight: 700;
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
		transition: transform 0.25s ease;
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
		animation: hud-spin 14s linear infinite;
	}
	.hud-reticle__ring--inner {
		inset: 8px;
		border: 1px solid rgba(61, 155, 255, 0.35);
		border-top-color: var(--hud-cyan);
		animation-duration: 3s;
	}
	.hud-reticle__icon {
		display: inline-flex;
		filter: drop-shadow(0 0 8px var(--hud-cyan));
	}
	.hud-panel__kicker {
		margin: 0;
		font-family: var(--hud-mono);
		font-size: 0.6875rem;
		letter-spacing: 0.2em;
		color: var(--hud-cyan);
	}
	.hud-panel__title {
		margin: var(--rt-space-1) 0 0;
		font-size: 1.5rem;
		font-weight: 700;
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
		font-size: 0.625rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--hud-text-2);
	}
	.hud-panel__stats dd {
		margin: 0;
		font-family: var(--hud-mono);
		font-size: 1.75rem;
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
		clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px));
		transition:
			border-color 0.2s ease,
			background-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.hud-card__index {
		grid-area: index;
		margin-bottom: var(--rt-space-2);
		font-family: var(--hud-mono);
		font-size: 0.625rem;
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
			opacity 0.2s ease,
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
