<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import { GROUPS } from '#lib/learn/subjects.js';

	const active = $derived(
		GROUPS.find((g) => g.id === page.url.searchParams.get('tab')) ?? GROUPS[0]
	);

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

<PageSheet title="Learn" intro="Pick a main tab, then a subject to dig into.">
	<nav class="learn-tabs" aria-label="Learn sections">
		{#each GROUPS as g (g.id)}
			<a
				href="?tab={g.id}"
				class="learn-tab"
				style:--tab={g.color}
				aria-current={g.id === active.id ? 'page' : undefined}
				onclick={(e) => pick(e, g.id)}
			>
				<span class="learn-tab__emoji" aria-hidden="true">{g.emoji}</span>
				<span class="learn-tab__label">{g.label}</span>
			</a>
		{/each}
	</nav>

	<section class="learn-panel" style:--tab={active.color} aria-label={active.label}>
		<header class="learn-panel__head">
			<span class="learn-panel__emoji" aria-hidden="true">{active.emoji}</span>
			<div>
				<h2 class="learn-panel__title">{active.label}</h2>
				<p class="learn-panel__intro">{active.intro}</p>
			</div>
		</header>

		<ul class="subjects">
			{#each active.items as s (s.id)}
				<li>
					<CategoryTile icon={s.icon} label={s.name} count={s.note} href={s.href} />
				</li>
			{/each}
		</ul>
	</section>
</PageSheet>

<style>
	.learn-tabs {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin-bottom: var(--rt-space-5);
	}
	.learn-tab {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 2.75rem;
		padding: 0 var(--rt-space-4) 0 var(--rt-space-2);
		border: 1.5px solid color-mix(in srgb, var(--tab) 30%, transparent);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--tab) 10%, var(--rt-paper));
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: var(--rt-title-weight);
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color 0.15s ease,
			border-color 0.15s ease,
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}
	.learn-tab__emoji {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-paper);
		font-size: 1.125rem;
		line-height: 1;
	}
	.learn-tab:hover {
		background: color-mix(in srgb, var(--tab) 20%, var(--rt-paper));
		border-color: var(--tab);
		transform: translateY(-1px);
	}
	.learn-tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.learn-tab[aria-current='page'] {
		background: var(--tab);
		border-color: var(--tab);
		color: #fff;
		box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--tab) 70%, transparent);
		transform: translateY(-1px);
	}

	.learn-panel {
		padding: var(--rt-space-5);
		border-radius: 1.25rem;
		border: 1.5px solid color-mix(in srgb, var(--tab) 25%, transparent);
		background: linear-gradient(
			160deg,
			color-mix(in srgb, var(--tab) 14%, var(--rt-paper)) 0%,
			var(--rt-paper) 55%
		);
	}
	.learn-panel__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		margin-bottom: var(--rt-space-5);
	}
	.learn-panel__emoji {
		display: grid;
		place-items: center;
		flex: none;
		width: 3.5rem;
		height: 3.5rem;
		border-radius: 1rem;
		border: 1.5px solid color-mix(in srgb, var(--tab) 40%, transparent);
		background: color-mix(in srgb, var(--tab) 22%, var(--rt-paper));
		font-size: 1.75rem;
		line-height: 1;
		box-shadow: 0 8px 20px -10px var(--tab);
	}
	.learn-panel__title {
		margin: 0;
		font-family: var(--rt-font-family);
		font-size: 1.375rem;
		font-weight: 700;
		color: var(--rt-ink);
	}
	.learn-panel__intro {
		margin: var(--rt-space-1) 0 0;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.subjects {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: var(--rt-space-4);
	}
	.subjects li {
		position: relative;
		border-radius: var(--rt-radius-squircle-24);
		overflow: hidden;
	}
	.subjects li::after {
		content: '';
		position: absolute;
		inset: 0 auto 0 0;
		width: 5px;
		background: var(--tab);
		pointer-events: none;
	}
	.subjects :global(.rt-category-tile) {
		height: 100%;
	}

	@media (max-width: 40rem) {
		.learn-tabs {
			flex-wrap: nowrap;
			overflow-x: auto;
			scrollbar-width: none;
			margin-inline: calc(var(--rt-space-4) * -1);
			padding: var(--rt-space-1) var(--rt-space-4);
		}
		.learn-tabs::-webkit-scrollbar {
			display: none;
		}
		.learn-panel {
			padding: var(--rt-space-4);
		}
	}
</style>
