<script>
	import { cubicOut } from 'svelte/easing';
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import { cities } from '../Tag/cities.js';

	let {
		open = false,
		query = $bindable(''),
		scope = $bindable('all'),
		variant = 'desktop',
		phoneField = false,
		placeholder = 'Search markets, deals, articles, people',
		recents = [],
		markets = [],
		marketsTitle = 'Markets',
		marketsPage = 8,
		topics = [],
		popular = [],
		popularTitle = 'Most read today',
		results = [],
		onselect,
		onclose,
		onfollow,
		onsearchall,
		onpickrecent,
		origin = null
	} = $props();

	const SCOPES = [
		{ id: 'all', label: 'All', kind: '' },
		{ id: 'articles', label: 'Articles', kind: 'Article' },
		{ id: 'properties', label: 'Properties', kind: 'Property' },
		{ id: 'people', label: 'People', kind: 'Person' },
		{ id: 'forums', label: 'Forums', kind: 'Forum post' },
		{ id: 'podcasts', label: 'Podcasts', kind: 'Podcast' }
	];

	const KINDS = {
		Article: { icon: 'today', tone: 'var(--rt-blue-text)', tint: 10 },
		Property: { icon: 'home', tone: 'var(--rt-ink)', tint: 0 },
		'Forum post': { icon: 'reply', tone: cities.LAS.ink, tint: 12 },
		Market: { icon: 'pin', tone: cities.PHX.ink, tint: 12 },
		Person: { icon: 'account', tone: 'var(--rt-ink)', tint: 0 },
		Podcast: { icon: 'podcasts', tone: cities.DFW.ink, tint: 12 }
	};

	let field = $state();
	let active = $state(0);
	let shown = $state(0);
	let sentinel = $state();
	let rail = $state();

	const desktop = $derived(variant === 'desktop');
	const hasQuery = $derived(query.trim().length > 0);
	const scopeKind = $derived(SCOPES.find((s) => s.id === scope)?.kind ?? '');
	const scopeLabel = $derived(SCOPES.find((s) => s.id === scope)?.label ?? 'All');
	const hits = $derived(scopeKind ? results.filter((r) => r.kind === scopeKind) : results);

	const anchor = $derived.by(() => {
		if (!open || variant !== 'desktop') return null;
		const rect = origin?.()?.getBoundingClientRect();
		if (!rect) return null;
		const room = document.documentElement.clientWidth - VIEWPORT_MARGIN_PX * 2;
		const width = Math.min(Math.max(rect.width + BAR_INSET_X_PX * 2, DESKTOP_WIDTH_PX), room);
		const centered = rect.left + rect.width / 2 - width / 2;
		return {
			left: Math.min(Math.max(centered, VIEWPORT_MARGIN_PX), VIEWPORT_MARGIN_PX + room - width),
			top: rect.top + (rect.height - FIELD_HEIGHT_PX) / 2 - BAR_INSET_Y_PX,
			width
		};
	});

	const visibleMarkets = $derived(markets.slice(0, shown));

	$effect(() => {
		query;
		scope;
		active = 0;
	});

	$effect(() => {
		if (!open) shown = marketsPage;
		else if (shown === 0) shown = marketsPage;
	});

	$effect(() => {
		shown;
		if (!sentinel || !rail || shown >= markets.length) return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					shown = Math.min(shown + marketsPage, markets.length);
				}
			},
			{ root: rail, rootMargin: '0px 240px 0px 0px' }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!open || !(desktop || phoneField)) return;
		const frame = requestAnimationFrame(() => field?.focus({ preventScroll: true }));
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		if (!open) return;
		const before = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = before;
		};
	});

	$effect(() => {
		if (!open) return;
		document.getElementById(`rt-search-hit-${active}`)?.scrollIntoView({ block: 'nearest' });
	});

	const BACKDROP_BLUR_PX = 8;
	const VEIL_MS = 240;
	const RISE_MS = 320;
	const DESKTOP_START_SCALE = 0.97;
	const DESKTOP_START_SHIFT_PX = -8;
	const MORPH_BLEED_PX = 48;
	const BAR_INSET_X_PX = 12;
	const BAR_INSET_Y_PX = 8;
	const FIELD_HEIGHT_PX = 40;
	const VIEWPORT_MARGIN_PX = 8;
	const DESKTOP_WIDTH_PX = 768;
	const DIALOG_RADIUS_PX = 24;

	function prefersReducedMotion() {
		return (
			typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
	}

	function veil() {
		return {
			duration: prefersReducedMotion() ? 0 : VEIL_MS,
			easing: cubicOut,
			css: (t) =>
				`opacity: ${t}; backdrop-filter: blur(${t * BACKDROP_BLUR_PX}px); -webkit-backdrop-filter: blur(${t * BACKDROP_BLUR_PX}px);`
		};
	}

	function rise(node) {
		const fromDesktop = variant === 'desktop';
		const duration = prefersReducedMotion() ? 0 : RISE_MS;
		const source = fromDesktop ? origin?.() : null;
		const bar = node.querySelector('.rt-search__field');
		if (!source || !bar) {
			return {
				duration,
				easing: cubicOut,
				css: (t, u) =>
					fromDesktop
						? `opacity: ${t}; transform: translateY(${u * DESKTOP_START_SHIFT_PX}px) scale(${DESKTOP_START_SCALE + (1 - DESKTOP_START_SCALE) * t});`
						: `opacity: ${t}; transform: translateY(${u * 2}rem);`
			};
		}
		const from = source.getBoundingClientRect();
		const box = node.getBoundingClientRect();
		const field = bar.getBoundingClientRect();
		const shiftX = from.left + from.width / 2 - (field.left + field.width / 2);
		const shiftY = from.top + from.height / 2 - (field.top + field.height / 2);
		const startLeft = from.left - box.left - shiftX;
		const startTop = from.top - box.top - shiftY;
		const startRight = box.width - startLeft - from.width;
		const startBottom = box.height - startTop - from.height;
		const startRadius = from.height / 2;
		return {
			duration,
			easing: cubicOut,
			css: (t, u) =>
				`opacity: ${Math.min(1, t * 4)}; transform: translate(${shiftX * u}px, ${shiftY * u}px); clip-path: inset(${startTop * u - MORPH_BLEED_PX * t}px ${startRight * u - MORPH_BLEED_PX * t}px ${startBottom * u - MORPH_BLEED_PX * t}px ${startLeft * u - MORPH_BLEED_PX * t}px round ${startRadius * u + DIALOG_RADIUS_PX * t}px);`
		};
	}

	function tileStyle(hit) {
		const kind = KINDS[hit.kind] ?? KINDS.Article;
		const tint = kind.tint ? `color-mix(in srgb, ${kind.tone} ${kind.tint}%, transparent)` : 'var(--rt-wash)';
		return `--tile-tint: ${tint}; --tile-ink: ${kind.tone};`;
	}

	function pickRecent(text) {
		query = text;
		onpickrecent?.(text);
		field?.focus({ preventScroll: true });
	}

	function onkeydown(event) {
		if (event.key === 'ArrowDown' && hits.length) {
			event.preventDefault();
			active = (active + 1) % hits.length;
		} else if (event.key === 'ArrowUp' && hits.length) {
			event.preventDefault();
			active = (active - 1 + hits.length) % hits.length;
		} else if (event.key === 'Enter') {
			event.preventDefault();
			if (hits[active]) onselect?.(hits[active]);
			else if (hasQuery) onsearchall?.(query.trim());
		} else if (event.key === 'Escape') {
			event.preventDefault();
			onclose?.();
		}
	}
</script>

{#snippet searchField()}
	<div class="rt-search__field">
		<span class="rt-search__glass"><Icon name="search" size={20} /></span>
		<input
			bind:this={field}
			bind:value={query}
			type="text"
			role="combobox"
			aria-label="Search"
			aria-expanded={hasQuery}
			aria-controls="rt-search-hits"
			aria-activedescendant={hasQuery && hits.length ? `rt-search-hit-${active}` : undefined}
			enterkeyhint="search"
			autocomplete="off"
			spellcheck="false"
			{placeholder}
			{onkeydown}
		/>
	</div>
{/snippet}

{#snippet scopeChips(role)}
	<div class="rt-search__scopes" role={role === 'tabs' ? 'tablist' : 'group'} aria-label="Filter results">
		{#each SCOPES as item (item.id)}
			<button
				type="button"
				role={role === 'tabs' ? 'tab' : undefined}
				aria-selected={role === 'tabs' ? scope === item.id : undefined}
				aria-pressed={role === 'tabs' ? undefined : scope === item.id}
				class="rt-search__scope"
				class:rt-search__scope--on={scope === item.id}
				onclick={() => (scope = item.id)}
			>
				{item.label}
			</button>
		{/each}
	</div>
{/snippet}

{#snippet hitRow(hit, index)}
	<a
		id="rt-search-hit-{index}"
		class="rt-search__hit"
		class:rt-search__hit--on={index === active}
		role="option"
		aria-selected={index === active}
		href={hit.href ?? '#'}
		style={tileStyle(hit)}
		onclick={(event) => {
			event.preventDefault();
			onselect?.(hit);
		}}
		onmousemove={() => (active = index)}
	>
		{#if hit.kind === 'Person'}
			<Avatar src={hit.img} seed={hit.title} alt="" size={48} />
		{:else if hit.img}
			<img class="rt-search__thumb" src={hit.img} alt="" />
		{:else}
			<span class="rt-search__thumb rt-search__thumb--icon">
				<Icon name={hit.icon ?? KINDS[hit.kind]?.icon ?? 'search'} size={22} />
			</span>
		{/if}
		<span class="rt-search__hit-words">
			<b>{hit.title}</b>
			<span>{hit.kind} · {hit.meta}</span>
		</span>
		{#if desktop && index === active}<span class="rt-search__enter">Enter ↵</span>{/if}
	</a>
{/snippet}

{#snippet marketCard(market)}
	<div class="rt-search__market">
		<a class="rt-search__market-card" href={market.href ?? '#'} onclick={(event) => {
			event.preventDefault();
			onselect?.({ ...market, kind: 'Market', title: market.name });
		}}>
			<span class="rt-search__market-top">
				<span class="rt-search__dot" style:background={market.color}></span>
				<b>{market.code}</b>
			</span>
			{#if market.value}
				<span class="rt-search__market-metric">{market.metric}</span>
				<span class="rt-search__market-value">{market.value}</span>
				<span class="rt-search__chg" class:rt-search__chg--up={market.up}>
					<Icon name={market.up ? 'trend-up' : 'trend-down'} size={14} stroke={2.5} />{market.change}
				</span>
			{:else}
				<span class="rt-search__market-value rt-search__market-name">{market.name}</span>
			{/if}
		</a>
		<button
			type="button"
			class="rt-search__follow"
			class:rt-search__follow--on={market.following}
			aria-pressed={market.following}
			aria-label={market.following ? `Unfollow ${market.name ?? market.code}` : `Follow ${market.name ?? market.code}`}
			onclick={() => onfollow?.(market.code)}
		>
			<Icon name={market.following ? 'check' : 'plus'} size={16} stroke={2.5} />
		</button>
	</div>
{/snippet}

{#snippet popularRows()}
	{#each popular as story, i (story.href ?? story.title)}
		<a
			class="rt-search__story"
			class:rt-search__story--first={i === 0}
			href={story.href ?? '#'}
			onclick={(event) => {
				event.preventDefault();
				onselect?.({ ...story, kind: 'Article' });
			}}
		>
			<span class="rt-search__story-n">{i + 1}</span>
			<span class="rt-search__story-words">
				<b>{story.title}</b>
				<span>{story.meta}</span>
			</span>
			{#if story.img}<img src={story.img} alt="" />{/if}
		</a>
	{/each}
{/snippet}

{#if open}
	<div class="rt-search rt-search--{variant}">
		{#if desktop}
			<button
				type="button"
				class="rt-search__scrim"
				aria-label="Close search"
				tabindex="-1"
				onclick={onclose}
				transition:veil|global
			></button>
		{/if}
		<div
			class="rt-search__dialog"
			class:rt-search__dialog--anchored={desktop && anchor}
			style:--rt-search-anchor-left={anchor ? `${anchor.left}px` : null}
			style:--rt-search-anchor-top={anchor ? `${anchor.top}px` : null}
			style:--rt-search-anchor-width={anchor ? `${anchor.width}px` : null}
			role={desktop ? 'dialog' : 'region'}
			aria-modal={desktop ? 'true' : undefined}
			aria-label="Search"
			transition:rise
		>
			{#if desktop}
				<div class="rt-search__bar">{@render searchField()}</div>
			{/if}
			{#if !desktop && phoneField}
				<div class="rt-search__bar rt-search__bar--phone">{@render searchField()}</div>
			{/if}
			<div class="rt-search__scroll">
			{#if desktop && (recents.length || hasQuery)}
				<div class="rt-search__top">
					{#if recents.length}
						<div class="rt-search__recents">
							{#each recents as text (text)}
								<button type="button" class="rt-search__recent" onclick={() => pickRecent(text)}>
									<Icon name="clock" size={14} />{text}
								</button>
							{/each}
						</div>
					{/if}
					{#if hasQuery}
						<div class="rt-search__results">
							{@render scopeChips('group')}
							<div id="rt-search-hits" class="rt-search__hits" role="listbox" aria-label="Results">
								{#each hits as hit, index (hit.id)}{@render hitRow(hit, index)}{/each}
								{#if !hits.length}
									<span class="rt-search__none">Nothing in {scopeLabel} for “{query.trim()}”. Try All.</span>
								{/if}
							</div>
							{#if onsearchall}
								<button type="button" class="rt-search__all" onclick={() => onsearchall(query.trim())}>
									See all results for “{query.trim()}”
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if !desktop && hasQuery}{@render scopeChips('tabs')}{/if}

			{#if hasQuery && !desktop}
				<div id="rt-search-hits" class="rt-search__phone-hits" role="listbox" aria-label="Results">
					{#each hits as hit, index (hit.id)}{@render hitRow(hit, index)}{/each}
					{#if !hits.length}
						<span class="rt-search__none">Nothing in {scopeLabel} for “{query.trim()}”. Try All.</span>
					{/if}
				</div>
			{/if}

			{#if !hasQuery}
				{#if markets.length}
					<section class="rt-search__section rt-search__section--markets">
						<h2>{marketsTitle}</h2>
						<div class="rt-search__markets" bind:this={rail}>
							{#each visibleMarkets as market (market.code)}{@render marketCard(market)}{/each}
							{#if shown < markets.length}
								<span class="rt-search__sentinel" bind:this={sentinel} aria-hidden="true"></span>
							{/if}
						</div>
					</section>
				{/if}
				{#if topics.length}
					<section class="rt-search__section">
						<h2>Explore topics</h2>
						<div class="rt-search__topics">
							{#each topics as topic (topic.label)}
								<a
									class="rt-search__topic"
									href={topic.href ?? '#'}
									style:--tone={topic.tone}
									onclick={(event) => {
										event.preventDefault();
										onselect?.({ ...topic, kind: 'Topic', title: topic.label });
									}}
								>
									{topic.label}
								</a>
							{/each}
						</div>
					</section>
				{/if}
				{#if popular.length}
					<section class="rt-search__section rt-search__section--stories">
						<h2>{popularTitle}</h2>
						<div class="rt-search__stories">{@render popularRows()}</div>
					</section>
				{/if}
			{/if}

			</div>

			{#if desktop}
				<div class="rt-search__foot" aria-hidden="true">
					<span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span>
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.rt-search {
		--rt-search-lead: 1.0625rem;
		position: fixed;
		inset: 0;
		z-index: var(--rt-z-overlay);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-search--desktop {
		--rt-search-bar-block: 3.5rem;
		display: flex;
		justify-content: center;
		align-items: flex-start;
		padding-top: 0.75rem;
	}

	.rt-search__scrim {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		background: color-mix(in srgb, var(--rt-ink) 20%, transparent);
		cursor: default;
	}
	:global([data-theme='dark']) .rt-search__scrim {
		background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-search__scrim {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}

	.rt-search__dialog {
		position: relative;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		overflow: hidden;
		background: var(--rt-paper);
	}

	.rt-search--desktop .rt-search__dialog.rt-search__dialog--anchored {
		position: absolute;
		left: var(--rt-search-anchor-left);
		top: var(--rt-search-anchor-top);
		width: var(--rt-search-anchor-width);
		max-height: calc(100vh - var(--rt-search-anchor-top) - 1rem);
	}

	.rt-search__scroll {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}

	.rt-search--desktop .rt-search__dialog {
		width: min(48rem, calc(100% - 2rem));
		max-height: calc(100vh - 2rem);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-search--mobile {
		--rt-search-bar-block: 3.75rem;
		inset: var(--rt-search-top, 3.75rem) 0 var(--rt-search-bottom, 0px);
		background: var(--rt-screen);
	}

	.rt-search--mobile .rt-search__dialog {
		position: absolute;
		inset: 0;
		background: var(--rt-screen);
	}

	.rt-search--mobile .rt-search__scroll {
		padding-bottom: 1.5rem;
	}

	.rt-search__head {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: var(--rt-space-6) 2rem 0;
	}

	.rt-search__bar {
		flex: none;
		z-index: var(--rt-z-raised);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
		background: inherit;
	}

	.rt-search__bar--phone {
		padding: var(--rt-space-3) var(--rt-gutter);
	}

	.rt-search__bar .rt-search__field {
		flex: 1;
		min-width: 0;
	}

	.rt-search__top {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0 0.75rem 0.75rem;
	}



	.rt-search__section h2 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}

	.rt-search__field {
		position: relative;
	}

	.rt-search__glass {
		position: absolute;
		left: 0.875rem;
		top: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		color: var(--rt-ink-2);
	}

	.rt-search__field input {
		width: 100%;
		height: 2.5rem;
		box-sizing: border-box;
		padding: 0 1rem 0 var(--rt-space-7);
		border: 0;
		border-radius: var(--rt-radius-search);
		outline: 0;
		background: var(--rt-wash);
		font: inherit;
		font-size: var(--rt-body-size);
		color: var(--rt-ink);
		appearance: none;
	}

	.rt-search__field input::placeholder {
		color: var(--rt-ink-2);
	}

	.rt-search__recents,
	.rt-search__scopes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.rt-search__recent {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		cursor: pointer;
		transition:
			background var(--rt-motion-press) var(--rt-motion-ease),
			color var(--rt-motion-press) var(--rt-motion-ease),
			transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__recent :global(svg) {
		color: var(--rt-ink-2);
	}

	.rt-search__results {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.rt-search__scope {
		height: 2rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		cursor: pointer;
		transition:
			background var(--rt-motion-press) var(--rt-motion-ease),
			color var(--rt-motion-press) var(--rt-motion-ease),
			transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__scope:active,
	.rt-search__recent:active,
	.rt-search__topic:active {
		transform: scale(0.96);
	}

	.rt-search__scope--on {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-search__hits {
		display: flex;
		flex-direction: column;
		margin: 0 -0.75rem;
	}

	.rt-search__hit {
		scroll-margin-top: var(--rt-search-bar-block);
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: 0.5rem 0.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		text-decoration: none;
		transition:
			background var(--rt-motion-press) var(--rt-motion-ease),
			color var(--rt-motion-press) var(--rt-motion-ease),
			transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__hit--on {
		background: var(--rt-wash);
	}

	.rt-search__hit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-search__thumb {
		flex: none;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 10px;
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}

	.rt-search__thumb--icon {
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--tile-tint);
		color: var(--tile-ink);
	}

	.rt-search__hit-words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	.rt-search__hit-words b {
		overflow: hidden;
		font-weight: var(--rt-weight-semibold);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-search__hit-words span,
	.rt-search__enter {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-search__enter {
		flex: none;
	}

	.rt-search__none {
		padding: 0.75rem;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
	}

	.rt-search__all {
		align-self: flex-start;
		padding: 0.25rem 0.75rem;
		border: 0;
		background: none;
		color: var(--rt-blue-text);
		font: inherit;
		font-weight: var(--rt-weight-semibold);
		cursor: pointer;
	}

	.rt-search__section {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.75rem;
		border-top: 1px solid var(--rt-line);
	}

	.rt-search__section--markets {
		padding-right: 0;
	}

	.rt-search__markets {
		display: flex;
		gap: 0.75rem;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}

	.rt-search__market {
		position: relative;
		display: flex;
		flex: none;
		width: 10.5rem;
		min-width: 0;
		scroll-snap-align: start;
	}

	.rt-search__market-card {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		transition: background var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__market-card:hover {
		background: var(--rt-wash);
	}

	.rt-search__market-top {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2rem;
		padding-right: 2rem;
		margin-bottom: var(--rt-space-2);
	}

	.rt-search__market-top b {
		font-weight: var(--rt-weight-semibold);
	}

	.rt-search__market-metric {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-search__dot {
		flex: none;
		background: var(--rt-ink-2);
		width: 10px;
		height: 10px;
		border-radius: var(--rt-radius-pill);
	}

	.rt-search__market-value {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		font-variant-numeric: tabular-nums;
	}

	.rt-search__market-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-search__chg {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		gap: 2px;
		margin-top: var(--rt-space-2);
		padding: 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}

	.rt-search__chg--up {
		color: var(--rt-up);
	}

	.rt-search__follow {
		position: absolute;
		top: var(--rt-space-3);
		right: var(--rt-space-3);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		cursor: pointer;
		transition: transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__follow:active {
		transform: scale(0.92);
	}

	.rt-search__follow--on {
		background: var(--rt-blue);
		color: var(--rt-on-cta);
	}

	.rt-search__sentinel {
		flex: none;
		width: 1px;
	}

	.rt-search__topics {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.rt-search__topic {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		font-weight: 400;
		text-decoration: none;
		transition:
			background var(--rt-motion-press) var(--rt-motion-ease),
			color var(--rt-motion-press) var(--rt-motion-ease),
			transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__topic::before {
		content: '';
		flex: none;
		width: 10px;
		height: 10px;
		border-radius: var(--rt-radius-pill);
		background: var(--tone);
	}

	.rt-search__stories {
		display: flex;
		flex-direction: column;
		margin-top: -0.5rem;
	}

	.rt-search__story {
		display: flex;
		gap: 0.75rem;
		padding: var(--rt-space-3) 0;
		border-top: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-search__story--first {
		border-top: 0;
	}

	.rt-search__story-n {
		flex: none;
		width: 1.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
	}

	.rt-search__story-words {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}

	.rt-search__story-words b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}

	.rt-search__story-words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-search__story img {
		flex: none;
		width: 4.5rem;
		height: 3.5rem;
		border-radius: 10px;
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}

	.rt-search__foot {
		display: flex;
		gap: 1rem;
		margin-top: auto;
		padding: 0.5rem 0.75rem;
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}







	.rt-search--mobile .rt-search__scopes {
		flex-wrap: nowrap;
		overflow-x: auto;
		flex: none;
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		scrollbar-width: none;
	}

	.rt-search--mobile .rt-search__scope {
		flex: none;
	}

	.rt-search__phone-hits {
		display: flex;
		flex-direction: column;
	}

	.rt-search__phone-hits .rt-search__hit {
		gap: 0.75rem;
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		border-radius: 0;
		background: none;
	}

	.rt-search__phone-hits .rt-search__hit:active,
	.rt-search--mobile .rt-search__story:active {
		background: var(--rt-wash);
	}

	.rt-search__phone-hits .rt-search__none {
		padding-inline: var(--rt-gutter);
	}

	.rt-search__phone-hits .rt-search__thumb {
		width: 2.75rem;
		height: 2.75rem;
	}

	.rt-search--mobile .rt-search__section {
		padding: var(--rt-space-5) 0;
		gap: var(--rt-space-4);
	}

	.rt-search--mobile .rt-search__section:first-child {
		border-top: 0;
	}

	.rt-search--mobile .rt-search__section--stories {
		padding-bottom: 0;
	}

	.rt-search--mobile .rt-search__section h2,
	.rt-search--mobile .rt-search__topics,
	.rt-search--mobile .rt-search__story {
		padding-inline: var(--rt-gutter);
	}

	.rt-search--mobile .rt-search__markets {
		gap: var(--rt-space-3);
		padding-inline: var(--rt-gutter);
		scroll-padding-inline: var(--rt-gutter);
	}

	.rt-search--mobile .rt-search__market {
		width: 10.5rem;
	}

	.rt-search--mobile .rt-search__story-words b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.rt-search--mobile .rt-search__story img {
		width: 5.5rem;
		height: 4.125rem;
	}

	.rt-search--mobile .rt-search__stories {
		margin-top: -0.75rem;
	}
</style>
