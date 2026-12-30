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
		cover = false,
		placeholder = 'Search RealTalk',
		recents = [],
		markets = [],
		marketsTitle = 'Markets',
		marketsPage = 8,
		topics = [],
		topicsTitle = 'Explore topics',
		people = [],
		peopleTitle = 'People',
		peopleHref = '',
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
	const covering = $derived(cover && !desktop);
	const hasQuery = $derived(query.trim().length > 0);
	const scopeKind = $derived(SCOPES.find((s) => s.id === scope)?.kind ?? '');
	const scopeLabel = $derived(SCOPES.find((s) => s.id === scope)?.label ?? 'All');
	const hits = $derived(scopeKind ? results.filter((r) => r.kind === scopeKind) : results);

	const anchor = $derived.by(() => {
		if (!open || variant !== 'desktop') return null;
		const rect = origin?.()?.getBoundingClientRect();
		if (!rect) return null;
		const room = document.documentElement.clientWidth - VIEWPORT_MARGIN_PX * 2;
		const width = Math.min(Math.max(rect.width, DESKTOP_MIN_WIDTH_PX), room);
		const centered = rect.left + rect.width / 2 - width / 2;
		return {
			left: Math.min(Math.max(centered, VIEWPORT_MARGIN_PX), VIEWPORT_MARGIN_PX + room - width),
			top: rect.top,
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
		if (!open || !(desktop || phoneField || covering)) return;
		if (covering) {
			field?.focus({ preventScroll: true });
			return;
		}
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

	const VEIL_MS = 240;
	const RISE_MS = 320;
	const DESKTOP_START_SCALE = 0.97;
	const DESKTOP_START_SHIFT_PX = -8;
	const MORPH_BLEED_PX = 48;
	const VIEWPORT_MARGIN_PX = 8;
	const DESKTOP_MIN_WIDTH_PX = 480;
	const FIELD_RADIUS_PX = 12;
	const DIALOG_RADIUS_PX = 20;

	function prefersReducedMotion() {
		return (
			typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
	}

	function veil() {
		return {
			duration: prefersReducedMotion() ? 0 : VEIL_MS,
			easing: cubicOut,
			css: (t) => `opacity: ${t};`
		};
	}

	function grow(node, duration) {
		const from = origin?.()?.getBoundingClientRect();
		if (!from?.width) return { duration, easing: cubicOut, css: (t) => `opacity: ${t};` };
		const box = node.getBoundingClientRect();
		const top = from.top - box.top;
		const left = from.left - box.left;
		const right = box.right - from.right;
		const bottom = box.bottom - from.bottom;
		const radius = Math.min(from.width, from.height) / 2;
		return {
			duration,
			easing: cubicOut,
			css: (t, u) =>
				`opacity: ${Math.min(1, t * 4)}; clip-path: inset(${top * u}px ${right * u}px ${bottom * u}px ${left * u}px round ${radius * u}px);`
		};
	}

	function rise(node) {
		const fromDesktop = variant === 'desktop';
		const duration = prefersReducedMotion() ? 0 : RISE_MS;
		if (covering) return grow(node, duration);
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
		const startRadius = FIELD_RADIUS_PX;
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
			if (covering) origin?.()?.focus({ preventScroll: true });
		}
	}
</script>

{#snippet searchField()}
	<div class="rt-search__field">
		<span class="rt-search__glass"><Icon name="search" size={20} weight="bold" /></span>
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
	{#each popular as story (story.href ?? story.title)}
		<a
			class="rt-search__story"
			href={story.href ?? '#'}
			onclick={(event) => {
				event.preventDefault();
				onselect?.({ ...story, kind: 'Article' });
			}}
		>
			{#if story.img}
				<img src={story.img} alt="" />
			{:else}
				<span class="rt-search__story-tile"><Icon name={story.icon ?? 'today'} size={22} /></span>
			{/if}
			<span class="rt-search__story-words">
				<b>{story.title}</b>
				<span>{story.meta}</span>
			</span>
			{#if story.value}
				<span class="rt-search__story-value">
					<b>{story.value}</b>
					<span>{story.caption}</span>
				</span>
			{/if}
		</a>
	{/each}
{/snippet}

{#if open}
	<div class="rt-search rt-search--{variant}" class:rt-search--cover={covering}>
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
			role={desktop || covering ? 'dialog' : 'region'}
			aria-modal={desktop || covering ? 'true' : undefined}
			aria-label="Search"
			transition:rise
		>
			{#if desktop || covering}
				<div class="rt-search__bar" class:rt-search__bar--cover={covering}>
					{@render searchField()}
					<button type="button" class="rt-search__close" aria-label="Close search" onclick={onclose}>
						<Icon name="x" size={18} />
					</button>
				</div>
			{/if}
			{#if !desktop && !covering && phoneField}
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
				{#if topics.length}
					<section class="rt-search__section">
						<h2>{topicsTitle}</h2>
						<div class="rt-search__topics">
							{#each topics as topic (topic.label)}
								<a
									class="rt-search__topic"
									href={topic.href ?? '#'}
									onclick={(event) => {
										event.preventDefault();
										onselect?.({ ...topic, kind: 'Topic', title: topic.label });
									}}
								>
									{#if topic.icon}<Icon name={topic.icon} size={18} />{/if}{topic.label}
								</a>
							{/each}
						</div>
					</section>
				{/if}
				{#if people.length}
					<section class="rt-search__section rt-search__section--rail">
						<div class="rt-search__section-head">
							<h2>{peopleTitle}</h2>
							{#if peopleHref}
								<a
									href={peopleHref}
									onclick={(event) => {
										event.preventDefault();
										onselect?.({ href: peopleHref, kind: 'Topic', title: peopleTitle });
									}}>See everyone</a
								>
							{/if}
						</div>
						<div class="rt-search__people">
							{#each people as person (person.href)}
								<a
									class="rt-search__person"
									href={person.href}
									onclick={(event) => {
										event.preventDefault();
										onselect?.({ ...person, kind: 'Person', title: person.name });
									}}
								>
									<Avatar src={person.img} seed={person.seed ?? person.name} alt="" size={52} />
									<b>{person.name}</b>
									{#if person.note}<span>{person.note}</span>{/if}
								</a>
							{/each}
						</div>
					</section>
				{/if}
				{#if popular.length}
					<section class="rt-search__section">
						<h2>{popularTitle}</h2>
						<div class="rt-search__stories">{@render popularRows()}</div>
					</section>
				{/if}
				{#if markets.length}
					<section class="rt-search__section rt-search__section--rail">
						<h2>{marketsTitle}</h2>
						<div class="rt-search__markets" bind:this={rail}>
							{#each visibleMarkets as market (market.code)}{@render marketCard(market)}{/each}
							{#if shown < markets.length}
								<span class="rt-search__sentinel" bind:this={sentinel} aria-hidden="true"></span>
							{/if}
						</div>
					</section>
				{/if}
			{/if}

			</div>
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
		--rt-search-bar-block: 2.75rem;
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
		background: color-mix(in srgb, var(--rt-ink) 40%, transparent);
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
		max-height: min(44rem, calc(100dvh - var(--rt-search-anchor-top) - 1rem));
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
		width: min(33rem, calc(100% - 2rem));
		max-height: calc(100vh - 2rem);
		border-radius: var(--rt-radius-well);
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

	.rt-search--mobile.rt-search--cover {
		inset: 0;
		background: none;
	}

	.rt-search--cover .rt-search__scroll {
		padding-bottom: calc(env(safe-area-inset-bottom, 0px) + var(--rt-space-5));
	}

	.rt-search--mobile:not(.rt-search--cover) .rt-search__scroll {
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
		background: inherit;
	}

	.rt-search--desktop .rt-search__bar {
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-search--desktop .rt-search__field input {
		height: 2.75rem;
		padding-left: var(--rt-space-7);
		border-radius: 0;
		background: none;
	}

	.rt-search--desktop .rt-search__glass {
		left: 1rem;
	}

	.rt-search__close {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		margin-right: var(--rt-space-2);
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-search__close:hover {
		background: var(--rt-wash);
	}

	.rt-search__close:focus-visible,
	.rt-search__topic:focus-visible,
	.rt-search__person:focus-visible,
	.rt-search__story:focus-visible,
	.rt-search__section-head a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-search__bar--phone {
		padding: var(--rt-space-3) var(--rt-gutter);
	}

	.rt-search__bar--cover {
		gap: var(--rt-space-2);
		padding: calc(env(safe-area-inset-top, 0px) + var(--rt-space-3)) var(--rt-space-2)
			var(--rt-space-3) var(--rt-gutter);
	}

	.rt-search__bar--cover .rt-search__field input {
		height: 2.75rem;
	}

	.rt-search__bar--cover .rt-search__close {
		width: 2.75rem;
		height: 2.75rem;
		margin-right: 0;
	}

	.rt-search__bar .rt-search__field {
		flex: 1;
		min-width: 0;
	}

	.rt-search__top {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: var(--rt-space-4) var(--rt-space-5) 0;
	}

	.rt-search__section:last-child {
		padding-bottom: var(--rt-space-5);
	}

	.rt-search__section h2 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
	}

	.rt-search__section-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}

	.rt-search__section-head a {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}

	.rt-search__people {
		display: flex;
		gap: var(--rt-space-2);
		margin-inline: calc(-1 * var(--rt-space-5));
		padding-inline: var(--rt-space-4);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}

	.rt-search__person {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: center;
		width: 5.25rem;
		color: var(--rt-ink);
		text-align: center;
		text-decoration: none;
	}

	.rt-search__person b,
	.rt-search__person span:last-child {
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.rt-search__person b {
		margin-top: var(--rt-space-2);
		font-weight: var(--rt-weight-semibold);
	}

	.rt-search__person > b + span {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
		color: var(--rt-ink);
		pointer-events: none;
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
		margin: 0 calc(-1 * var(--rt-space-5));
		padding-bottom: var(--rt-space-3);
	}

	.rt-search__hit {
		scroll-margin-top: var(--rt-search-bar-block);
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: 0.5rem var(--rt-space-5);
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
		gap: var(--rt-space-3);
		padding: var(--rt-space-5) var(--rt-space-5) 0;
	}

	.rt-search__markets {
		display: flex;
		gap: 0.75rem;
		margin-inline: calc(-1 * var(--rt-space-5));
		padding-inline: var(--rt-space-5);
		scroll-padding-inline: var(--rt-space-5);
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
		height: 2.25rem;
		padding: 0 var(--rt-space-4) 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
		transition:
			background var(--rt-motion-press) var(--rt-motion-ease),
			color var(--rt-motion-press) var(--rt-motion-ease),
			transform var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__stories {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin-inline: calc(-1 * var(--rt-space-2));
	}

	.rt-search__story {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink);
		text-decoration: none;
		transition: background var(--rt-motion-press) var(--rt-motion-ease);
	}

	.rt-search__story-words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	.rt-search__story-words b {
		overflow: hidden;
		font-weight: var(--rt-weight-semibold);
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	@media (hover: hover) {
		.rt-search__story:hover {
			background: var(--rt-wash);
		}
	}

	.rt-search__story-tile {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	.rt-search__story-value {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
	}

	.rt-search__story-value b {
		font-weight: var(--rt-weight-semibold);
	}

	.rt-search__story-value span,
	.rt-search__story-words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-search__story img {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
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
		padding-inline: var(--rt-gutter);
	}

	.rt-search--mobile .rt-search__people,
	.rt-search--mobile .rt-search__markets {
		margin-inline: calc(-1 * var(--rt-gutter));
		padding-inline: var(--rt-gutter);
		scroll-padding-inline: var(--rt-gutter);
	}
</style>
