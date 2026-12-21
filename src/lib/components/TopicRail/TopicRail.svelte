<script module>
	const lastHighlight = new Map();
</script>

<script>
	import { tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import Icon from '../Icon/Icon.svelte';
	import Landmark from '../Landmark/Landmark.svelte';
	import { cities } from '../Tag/cities.js';
	import CityMark from '../Tag/CityMark.svelte';

	let { variant = 'chips', topics = [], active = '', label = '', onchange, onremove, onfollow } = $props();

	let rail = $state();
	const removable = (topic) => Boolean(onremove) && topic.id !== active;
	const activeChip = () => rail?.querySelector('[aria-selected="true"]');

	async function remove(id) {
		onremove(id);
		await tick();
		activeChip()?.focus({ preventScroll: true });
	}

	$effect(() => {
		if (variant !== 'pills' || !active || !rail) return;
		const highlight = rail.querySelector('.rt-topic-rail__highlight');
		const pill = highlight?.parentElement;
		if (!pill) return;
		const end = { left: pill.offsetLeft, width: pill.offsetWidth };
		const start = lastHighlight.get(label);
		lastHighlight.set(label, end);
		if (!start || !end.width || prefersReducedMotion.current) return;
		if (start.left === end.left && start.width === end.width) return;
		const styles = getComputedStyle(rail);
		const glide = highlight.animate(
			[
				{
					transform: `translateX(${start.left - end.left}px) scaleX(${start.width / end.width})`
				},
				{ transform: 'none' }
			],
			{ duration: 420, easing: styles.getPropertyValue('--rt-motion-ease').trim() || 'ease-out' }
		);
		return () => glide.cancel();
	});

	$effect(() => {
		if (variant !== 'chips' || !active) return;
		const chip = activeChip();
		if (!chip) return;
		const overflow = rail.scrollWidth - rail.clientWidth;
		if (overflow <= 0) return;
		const railBox = rail.getBoundingClientRect();
		const chipBox = chip.getBoundingClientRect();
		const centered = chipBox.left - railBox.left - (railBox.width - chipBox.width) / 2;
		rail.scrollTo({ left: Math.min(overflow, Math.max(0, rail.scrollLeft + centered)) });
	});
</script>

{#snippet choice(topic)}
	<button
		type="button"
		role="tab"
		aria-selected={topic.id === active}
		class="rt-topic-rail__{variant === 'tabs' ? 'tab' : 'chip'}"
		class:rt-topic-rail__chip--removable={removable(topic)}
		style:--rt-chip-tone={topic.tone ?? (cities[topic.id]?.flag ? 'var(--rt-ink)' : cities[topic.id]?.ink)}
		onclick={() => onchange?.(topic.id)}
	>
		{#if variant !== 'tabs' && cities[topic.id]}
			<span class="rt-topic-rail__mark"><CityMark code={topic.id} stroke="currentColor" /></span>
			{topic.id}
		{:else}
			{#if topic.landmark}
				<span class="rt-topic-rail__mark"><Landmark name={topic.landmark} size={18} /></span>
			{/if}
			{topic.label}
		{/if}
	</button>
{/snippet}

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
{:else if variant === 'pills'}
	<nav
		bind:this={rail}
		class="rt-topic-rail rt-topic-rail--pills"
		aria-label={label.replace(/:$/, '') || 'Topics'}
	>
		{#each topics as topic (topic.id)}
			<a
				class="rt-topic-rail__pill"
				class:rt-topic-rail__pill--end={topic.end}
				href={topic.href ?? '#'}
				aria-current={topic.id === active ? 'page' : undefined}
				aria-expanded={topic.expanded}
				onclick={(event) => onfollow?.(event, topic)}
			>
				{#if topic.id === active}<span class="rt-topic-rail__highlight"></span>{/if}
				{#if topic.icon}
					<span class="rt-topic-rail__icon">
						<Icon
							name={topic.icon}
							size={16}
							weight={topic.id === active || topic.expanded ? 'fill' : 'regular'}
						/>
					</span>
				{/if}
				{topic.label}
			</a>
		{/each}
	</nav>
{:else}
	<div
		bind:this={rail}
		class="rt-topic-rail rt-topic-rail--{variant}"
		role="tablist"
		aria-label={label || undefined}
	>
		{#each topics as topic (topic.id)}
			{#if removable(topic)}
				<span class="rt-topic-rail__tag" role="presentation">
					{@render choice(topic)}
					<button
						type="button"
						class="rt-topic-rail__remove"
						aria-label="Remove {topic.label}"
						onclick={() => remove(topic.id)}
					>
						<Icon name="x" size={12} />
					</button>
				</span>
			{:else}
				{@render choice(topic)}
			{/if}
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
		gap: var(--rt-space-2);
		height: 2rem;
		border: none;
		padding: 0 var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
		cursor: pointer;
		transition:
			background-color var(--rt-motion-press) ease,
			color 0.15s ease;
	}

	.rt-topic-rail__chip:has(.rt-topic-rail__mark) {
		padding-left: var(--rt-space-3);
	}

	.rt-topic-rail__tag {
		position: relative;
		flex: none;
		display: inline-flex;
	}

	.rt-topic-rail__chip--removable {
		padding-right: 2rem;
	}

	.rt-topic-rail__remove {
		position: absolute;
		inset: 0 0 0 auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		padding: 0;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		cursor: pointer;
	}

	.rt-topic-rail__remove:hover {
		color: var(--rt-ink);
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
		padding: 0 var(--rt-space-4);
		color: var(--rt-ink);
		text-decoration: none;
		text-underline-offset: 6px;
		text-decoration-thickness: 2px;
	}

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

	.rt-topic-rail--pills {
		position: relative;
		align-items: center;
		gap: var(--rt-space-1);
		margin-inline: calc(-1 * var(--rt-bleed, 0rem));
		padding-inline: var(--rt-bleed, 0rem);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-topic-rail--pills::-webkit-scrollbar {
		display: none;
	}

	.rt-topic-rail__pill {
		position: relative;
		isolation: isolate;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2rem;
		padding: 0 var(--rt-space-3);
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}

	.rt-topic-rail__pill--end {
		margin-left: auto;
	}

	.rt-topic-rail__pill[aria-current='page'],
	.rt-topic-rail__pill[aria-expanded='true'] {
		color: var(--rt-ink);
	}

	@media (hover: hover) {
		.rt-topic-rail__pill:hover {
			color: var(--rt-ink);
			background: color-mix(in srgb, var(--rt-wash) 60%, transparent);
		}
	}

	.rt-topic-rail__highlight {
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		corner-shape: inherit;
		background: var(--rt-wash);
		transform-origin: left;
	}

	.rt-topic-rail__icon {
		display: inline-flex;
	}

	@media (max-width: 767px) {
		.rt-topic-rail__pill {
			height: 2.75rem;
		}

		.rt-topic-rail__highlight {
			inset-block: var(--rt-space-1);
		}
	}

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
	.rt-topic-rail__remove:focus-visible,
	.rt-topic-rail__link:focus-visible,
	.rt-topic-rail__pill:focus-visible,
	.rt-topic-rail__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
</style>
