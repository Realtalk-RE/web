<script>
	/**
	 * RealTalk SectionHead — canvas N0 "Section heads". A Title heading with one control at the
	 * right: a "See all" link (36px pill, Line edge, Ink 600) or any `action` snippet (e.g. a
	 * small SegmentedControl filter). tone 'blue' is the Latest head (Blue Text).
	 * `rule` adds the 12px gap and Line under it, for a head that stands alone.
	 * size 'display' sets the title in Display (32/40) — a page's own name over its topic nav,
	 * like the news home's "Today".
	 */
	let {
		title = '',
		tone = 'ink', // 'ink' | 'blue'
		level = 2,
		size = 'title', // 'title' | 'display'
		rule = false,
		href = '',
		linkLabel = 'See all',
		action,
		heading
	} = $props();
</script>

<div class="rt-section-head" class:rt-section-head--rule={rule}>
	{#if heading}
		{@render heading()}
	{:else}
	<svelte:element
		this={`h${level}`}
		class="rt-section-head__title"
		class:rt-section-head__title--blue={tone === 'blue'}
		class:rt-section-head__title--display={size === 'display'}>{title}</svelte:element
	>
	{/if}
	{#if action}
		{@render action()}
	{:else if href}
		<a class="rt-section-head__link" {href}>{linkLabel}</a>
	{/if}
</div>

<style>
	.rt-section-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		font-family: var(--rt-font-family);
	}

	.rt-section-head--rule {
		padding-bottom: 0.75rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-section-head__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}

	.rt-section-head__title--display {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-section-head__title--blue {
		color: var(--rt-blue-text);
	}

	.rt-section-head__link {
		position: relative;
		flex: none;
		height: 2.25rem;
		padding: 0 0.875rem;
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: 2.25rem;
		letter-spacing: var(--rt-body-tracking);
		font-weight: 600;
		text-decoration: none;
	}

	.rt-section-head__link::after {
		content: '';
		position: absolute;
		inset: -0.25rem 0;
	}

	.rt-section-head__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
