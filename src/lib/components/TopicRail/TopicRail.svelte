<script>
	/**
	 * RealTalk TopicRail — the news phase's topic picker, in three shapes:
	 *  - chips (default): a horizontal scrolling single-select filter. Ink fill marks the pick;
	 *    blue is never spent here (rule 01).
	 *  - nav (canvas N3 "Phoenix: Rent report | Price cuts | …"): a 56px row of links led by
	 *    `label` in 600, split by Line; the current topic is underlined 2px, 6px under.
	 *  - tabs (canvas N3b "Top | Latest"): equal 56px tabs; the selected one is Ink over a 3px
	 *    Blue bar, the rest Ink 2.
	 * topics: [{ id, label, href? }] — nav uses href; chips and tabs call onchange(id).
	 */
	import { cities } from '../Tag/cities.js';
	import CityMark from '../Tag/CityMark.svelte';

	let { variant = 'chips', topics = [], active = '', label = '', onchange } = $props();
</script>

{#if variant === 'nav'}
	<nav class="rt-topic-rail rt-topic-rail--nav" aria-label={label.replace(/:$/, '') || 'Topics'}>
		{#if label}<b class="rt-topic-rail__lead">{label}</b>{/if}
		{#each topics as topic (topic.id)}
			<a
				class="rt-topic-rail__link"
				href={topic.href ?? '#'}
				aria-current={topic.id === active ? 'page' : undefined}>{topic.label}</a
			>
		{/each}
	</nav>
{:else}
	<div
		class="rt-topic-rail rt-topic-rail--{variant}"
		role="tablist"
		aria-label={label || undefined}
	>
		{#each topics as topic (topic.id)}
			<button
				type="button"
				role="tab"
				aria-selected={topic.id === active}
				class="rt-topic-rail__{variant === 'tabs' ? 'tab' : 'chip'}"
				style:--rt-chip-tone={topic.tone ?? (cities[topic.id]?.flag ? 'var(--rt-ink)' : cities[topic.id]?.ink)}
				onclick={() => onchange?.(topic.id)}
			>
				{#if variant !== 'tabs' && cities[topic.id]}
					<span class="rt-topic-rail__mark"><CityMark code={topic.id} stroke="currentColor" /></span>
					{topic.id}
				{:else}
					{topic.label}
				{/if}
			</button>
		{/each}
	</div>
{/if}

<style>
	.rt-topic-rail {
		display: flex;
		font-family: var(--rt-font-family);
	}

	.rt-topic-rail--chips {
		gap: var(--rt-space-2);
		margin-inline: calc(-1 * var(--rt-bleed, 0rem));
		padding-inline: var(--rt-bleed, 0rem);
		scroll-padding-inline: var(--rt-bleed, 0rem);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-topic-rail--chips::-webkit-scrollbar {
		display: none;
	}

	.rt-topic-rail__chip {
		flex-shrink: 0;
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2rem;
		border: none;
		padding: 0 0.875rem 0 0.625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
		cursor: pointer;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}

	.rt-topic-rail__chip[style*='--rt-chip-tone'] {
		background: color-mix(in srgb, var(--rt-chip-tone) 10%, transparent);
		color: var(--rt-ink);
	}

	.rt-topic-rail__mark {
		display: inline-flex;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		color: var(--rt-chip-tone);
	}

	.rt-topic-rail__chip[aria-selected='true'] .rt-topic-rail__mark {
		color: var(--rt-paper);
	}

	.rt-topic-rail__chip[aria-selected='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}

	.rt-topic-rail__chip[aria-selected='true'][style*='--rt-chip-tone'] {
		background: var(--rt-chip-tone);
		color: var(--rt-paper);
	}

	/* nav — N3 */
	.rt-topic-rail--nav {
		align-items: center;
		height: 3.5rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-topic-rail__lead {
		flex: none;
		padding-right: 0.75rem;
		font-weight: 600;
	}

	.rt-topic-rail__link {
		position: relative;
		flex: none;
		display: flex;
		align-items: center;
		height: 2.75rem;
		padding: 0 0.875rem;
		color: var(--rt-ink);
		text-decoration: none;
		text-underline-offset: 6px;
		text-decoration-thickness: 2px;
	}

	/* The Line between links is the text's height (22px), not the 44px target's. */
	.rt-topic-rail__link + .rt-topic-rail__link::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		width: 1px;
		height: var(--rt-body-line);
		background: var(--rt-line);
		transform: translateY(-50%);
	}

	.rt-topic-rail__link[aria-current='page'],
	.rt-topic-rail__link:hover {
		text-decoration-line: underline;
	}

	/* tabs — N3b */
	.rt-topic-rail--tabs {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
	}

	.rt-topic-rail__tab {
		height: 3.5rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
		cursor: pointer;
	}

	.rt-topic-rail__tab[aria-selected='true'] {
		color: var(--rt-ink);
		box-shadow: inset 0 -3px 0 var(--rt-blue);
	}

	.rt-topic-rail__chip:focus-visible,
	.rt-topic-rail__link:focus-visible,
	.rt-topic-rail__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>
