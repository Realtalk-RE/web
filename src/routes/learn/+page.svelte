<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { GROUPS } from '#lib/learn/subjects.js';

	const active = $derived(
		GROUPS.find((g) => g.id === page.url.searchParams.get('tab')) ?? GROUPS[0]
	);
	const activeIndex = $derived(GROUPS.indexOf(active));
	const topicCount = $derived(
		active.items.reduce((n, s) => n + (Number.parseInt(s.note, 10) || 0), 0)
	);
	const pad = (n) => String(n).padStart(2, '0');

	function pick(event, id) {
		event.preventDefault();
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		goto(url, { replaceState: true, noScroll: true, keepFocus: true });
	}
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: where to start, construction, markets, strategies, deal analysis, the fundamentals and the services that support your rentals."
/>

<PageSheet title="Learn" intro="Pick a section, then a subject to dig into.">
	<div class="hud">
		<div class="hud__grid" aria-hidden="true"></div>

		<div class="hud__status" aria-hidden="true">
			<span class="hud__dot"></span>
			<span>LEARN SYSTEM ONLINE</span>
			<span class="hud__rule"></span>
			<span>{pad(GROUPS.length)} SECTIONS</span>
		</div>

		<nav class="hud-tabs" aria-label="Learn sections">
			{#each GROUPS as g, i (g.id)}
				<a
					href="?tab={g.id}"
					class="hud-tab"
					aria-current={g.id === active.id ? 'page' : undefined}
					onclick={(e) => pick(e, g.id)}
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
						<a class="hud-card" href={s.href}>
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
</PageSheet>

<style>
	.hud {
		--hud-bg: #050b16;
		--hud-bg-2: #0a1628;
		--hud-cyan: #3be2ff;
		--hud-cyan-dim: rgba(59, 226, 255, 0.22);
		--hud-cyan-faint: rgba(59, 226, 255, 0.08);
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
			radial-gradient(120% 80% at 50% -10%, rgba(59, 226, 255, 0.14), transparent 60%),
			linear-gradient(180deg, var(--hud-bg-2), var(--hud-bg));
		color: var(--hud-text);
		font-family: var(--rt-font-family);
		box-shadow:
			0 0 0 1px rgba(0, 0, 0, 0.4),
			0 24px 60px -30px rgba(59, 226, 255, 0.35);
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

	/* Tabs */
	.hud-tabs {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
		gap: var(--rt-space-2);
		margin-bottom: var(--rt-space-5);
	}
	.hud-tab {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr;
		grid-template-rows: auto auto;
		column-gap: var(--rt-space-2);
		align-items: center;
		padding: var(--rt-space-2) var(--rt-space-3);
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
		grid-column: 1 / -1;
		font-family: var(--hud-mono);
		font-size: 0.625rem;
		letter-spacing: 0.2em;
		opacity: 0.6;
	}
	.hud-tab__icon {
		display: inline-flex;
	}
	.hud-tab__label {
		font-family: var(--hud-mono);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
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
		border-color: rgba(59, 226, 255, 0.5);
		background: rgba(59, 226, 255, 0.06);
	}
	.hud-tab:focus-visible {
		outline: 2px solid var(--hud-cyan);
		outline-offset: 2px;
	}
	.hud-tab[aria-current='page'] {
		color: var(--hud-cyan);
		border-color: var(--hud-cyan);
		background: linear-gradient(180deg, rgba(59, 226, 255, 0.18), rgba(59, 226, 255, 0.04));
		box-shadow: inset 0 0 18px rgba(59, 226, 255, 0.25);
		text-shadow: 0 0 8px rgba(59, 226, 255, 0.7);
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
		border: 2px dashed rgba(59, 226, 255, 0.6);
		animation: hud-spin 14s linear infinite;
	}
	.hud-reticle__ring--inner {
		inset: 8px;
		border: 1px solid rgba(59, 226, 255, 0.35);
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
		text-shadow: 0 0 12px rgba(59, 226, 255, 0.6);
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
		background: linear-gradient(135deg, rgba(59, 226, 255, 0.07), rgba(10, 22, 40, 0.4) 60%);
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
		box-shadow: inset 0 0 24px rgba(59, 226, 255, 0.15);
	}
	.hud-card:hover .hud-card__icon {
		border-color: var(--hud-cyan);
		box-shadow: 0 0 12px rgba(59, 226, 255, 0.5);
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
	@keyframes hud-pulse {
		50% {
			opacity: 0.35;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hud__dot,
		.hud-reticle__ring {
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
