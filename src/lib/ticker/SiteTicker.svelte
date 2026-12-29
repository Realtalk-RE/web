<script>
	import { listArticles } from '#lib/articles.js';
	import { loadRates } from '#lib/rates/rates.js';
	import { fedWatch } from '#lib/home/feedChapters.js';
	import { loadDealOfTheWeek, loadFacts, loadLiveEvents } from '#lib/home/feedSources.js';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { live, watchLive } from '#lib/live/live.svelte.js';
	import { fedCountdown, tickerItems } from './tickerItems.js';

	const fed = fedCountdown(fedWatch(new Date()));
	let sources = $state.raw({});
	const items = $derived(tickerItems({ ...sources, posts: live.posts }));
	let paused = $state(false);

	$effect(() => {
		let live = true;
		Promise.all([
			listArticles().catch(() => []),
			loadRates(),
			loadDealOfTheWeek(),
			loadFacts(),
			loadLiveEvents()
		]).then(([news, rates, deal, facts, events]) => {
			if (!live) return;
			sources = {
				news,
				rates: rates?.rates ?? [],
				deal,
				facts,
				events
			};
		});
		return () => {
			live = false;
		};
	});

	$effect(() => watchLive());
</script>

{#snippet run(copy)}
	<ul class="ticker__run" aria-hidden={copy ? 'true' : undefined} inert={copy}>
		{#each items as item (item.id)}
			<li class="ticker__item">
				<svelte:element
					this={item.href ? 'a' : 'span'}
					class="ticker__link"
					href={item.href ?? undefined}
					target={item.external ? '_blank' : undefined}
					rel={item.external ? 'noopener noreferrer' : undefined}
				>
					<span class="ticker__emoji" aria-hidden="true">{item.emoji}</span>
					<b class="ticker__label ticker__label--{item.tone}">{item.label}</b>
					<span class="ticker__text">{item.text}</span>
				</svelte:element>
			</li>
		{/each}
	</ul>
{/snippet}

{#if items.length}
	<section
		class="ticker"
		class:ticker--paused={paused}
		aria-label="RealTalk ticker"
		style:--ticker-count={items.length}
	>
		{#if fed}
			<a class="ticker__fed" href={fed.href} title={fed.title} aria-label="{fed.title}. {fed.text}">
				<b>{fed.label}</b>
				<span>{fed.text}</span>
			</a>
		{/if}
		<div class="ticker__window">
			<div class="ticker__track">
				{@render run(false)}
				{@render run(true)}
			</div>
		</div>
		<div class="ticker__pause">
			<Button
				variant="ghost-quiet"
				shape="circle"
				size="compact"
				aria-pressed={paused}
				aria-label={paused ? 'Play the ticker' : 'Pause the ticker'}
				onclick={() => (paused = !paused)}
			>
				<Icon name={paused ? 'play' : 'pause'} size={14} />
			</Button>
		</div>
	</section>
{/if}

<style>
	.ticker {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		min-width: 0;
		overflow: hidden;
		background: var(--rt-wash);
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}
	.ticker__fed {
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-3) var(--rt-space-2) var(--rt-gutter);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		white-space: nowrap;
		text-decoration: none;
	}
	.ticker__fed b {
		font-weight: var(--rt-weight-semibold);
	}
	.ticker__fed span {
		font-variant-numeric: tabular-nums;
	}
	.ticker__fed:hover span {
		text-decoration: underline;
	}
	.ticker__fed:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.ticker__window {
		flex: 1;
		min-width: 0;
		margin-left: var(--rt-space-3);
		overflow: hidden;
	}
	.ticker__track {
		display: flex;
		width: max-content;
		animation: ticker-run linear infinite;
		animation-duration: calc(var(--rt-motion-slow) * var(--ticker-count) * 18);
	}
	.ticker:hover .ticker__track,
	.ticker:focus-within .ticker__track,
	.ticker--paused .ticker__track {
		animation-play-state: paused;
	}
	.ticker__run {
		display: flex;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.ticker__item {
		display: flex;
		align-items: center;
		white-space: nowrap;
	}
	.ticker__item::after {
		content: '';
		width: var(--rt-space-1);
		height: var(--rt-space-1);
		margin-inline: var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.ticker__link {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding-block: var(--rt-space-2);
		color: inherit;
		text-decoration: none;
	}
	a.ticker__link:hover .ticker__text {
		text-decoration: underline;
	}
	a.ticker__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.ticker__label {
		font-weight: var(--rt-weight-semibold);
	}
	.ticker__label--blue {
		color: var(--rt-blue-text);
	}
	.ticker__label--up {
		color: var(--rt-up);
	}
	.ticker__label--gold {
		color: var(--rt-gold-5);
	}
	.ticker__label--ink {
		color: var(--rt-ink-2);
	}
	.ticker__pause {
		position: absolute;
		inset-block: 0;
		right: 0;
		display: grid;
		place-items: center;
		padding-inline: var(--rt-space-1);
		background: var(--rt-wash);
		box-shadow: calc(var(--rt-space-4) * -1) 0 var(--rt-space-4) var(--rt-wash);
	}
	@keyframes ticker-run {
		from {
			translate: 0 0;
		}
		to {
			translate: -50% 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ticker__window {
			overflow-x: auto;
		}
		.ticker__track {
			animation: none;
		}
		.ticker__run + .ticker__run,
		.ticker__pause {
			display: none;
		}
	}
</style>
