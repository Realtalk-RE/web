<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import FeedTabs from '#lib/components/FeedTabs/FeedTabs.svelte';
	import { GROUPS } from '#lib/learn/subjects.js';

	const tabs = GROUPS.map((g) => ({ id: g.id, label: g.label }));
	const active = $derived(
		GROUPS.find((g) => g.id === page.url.searchParams.get('tab')) ?? GROUPS[0]
	);

	function pick(id) {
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
	<div class="learn-tabs">
		<FeedTabs {tabs} active={active.id} onchange={pick} label="Learn sections" />
	</div>

	<p class="learn-intro">{active.intro}</p>

	<ul class="subjects">
		{#each active.items as s (s.id)}
			<li>
				<CategoryTile icon={s.icon} label={s.name} count={s.note} href={s.href} />
			</li>
		{/each}
	</ul>
</PageSheet>

<style>
	.learn-tabs {
		overflow-x: auto;
		scrollbar-width: none;
		margin-bottom: var(--rt-space-4, 1rem);
	}
	.learn-tabs::-webkit-scrollbar {
		display: none;
	}
	.learn-tabs :global(.rt-feed-tabs) {
		min-width: 46rem;
	}
	.learn-intro {
		margin: 0 0 var(--rt-space-4, 1rem);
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
		gap: 1rem;
	}
	.subjects :global(.rt-category-tile) {
		height: 100%;
	}
</style>
