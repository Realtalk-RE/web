<script>
	import { highlight } from '../Highlight/highlight.js';
	/**
	 * RealTalk LatestList — canvas N0 "Latest list · newest in Blue Text" and N1's Latest rail.
	 * An optional Blue Text SectionHead with a small SegmentedControl filter, then rows of time +
	 * Body 600 headline split by Line. The newest row's time is Blue Text 600; the rest are Ink 2.
	 * With no `title`, the list stands alone (N0).
	 *
	 * items: [{ id, time, headline, href }]
	 * filters: [{ id, label }] (optional)
	 */
	import SectionHead from '../SectionHead/SectionHead.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';

	let {
		title = 'Latest',
		items = [],
		filters = [],
		activeFilter = '',
		onfilter,
		onitem
	} = $props();
</script>

<section class="rt-latest" aria-label={title || 'Latest'}>
	{#if title}
		<SectionHead {title} tone="blue">
			{#snippet action()}
				{#if filters.length}
					<SegmentedControl
						options={filters}
						active={activeFilter}
						onchange={onfilter}
						label="Filter"
						size="small"
					/>
				{/if}
			{/snippet}
		</SectionHead>
	{/if}
	<div class="rt-latest__rows">
		{#each items as item, i (item.id)}
			<a class="rt-latest__row" href={item.href ?? '#'} onclick={onitem}>
				<span class="rt-latest__time" class:rt-latest__time--new={i === 0}>{item.time}</span>
				<span class="rt-latest__headline"><span class="rt-highlight" use:highlight>{item.headline}</span></span>
			</a>
		{/each}
	</div>
</section>

<style>
	.rt-latest {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-latest__rows {
		display: flex;
		flex-direction: column;
	}

	.rt-latest__row {
		display: grid;
		grid-template-columns: 4rem minmax(0, 1fr);
		gap: 0.75rem;
		padding: var(--rt-space-4) 0;
		border-top: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-latest__row:first-child {
		border-top: 0;
	}

	.rt-latest__row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	/* Meta size on the body line, so the time sits on the headline's first baseline. */
	.rt-latest__time {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-latest__time--new {
		font-weight: 600;
		color: var(--rt-blue-text);
	}

	.rt-latest__headline {
		font-weight: 600;
	}
</style>
