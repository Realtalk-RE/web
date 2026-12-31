<script>
	import { getToken, useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SiteGraph from '#lib/components/SiteGraph/SiteGraph.svelte';
	import { signInHref } from '#lib/auth';
	import { theme } from '#lib/theme.svelte.js';
	import { sitePaths, parentPath } from '#lib/sitemap.js';
	import { trafficSummary } from '#lib/traffic.js';

	const ctx = useClerkContext();

	const BUSIEST_PAGES = 12;

	let status = $state('checking');
	let pages = $state([]);
	let windowDays = $state(30);
	let selected = $state('');

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (!ctx.auth.userId) {
			status = 'signed-out';
			return;
		}
		load();
	});

	async function load() {
		try {
			const summary = await trafficSummary(await getToken());
			if (summary.access !== 'allowed') {
				status = summary.access;
				return;
			}
			pages = summary.pages ?? [];
			windowDays = summary.window_days ?? 30;
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	const labelFor = (path) => (path === '/' ? 'Home' : path.split('/').filter(Boolean).at(-1));

	const graph = $derived.by(() => {
		const stats = new Map(pages.map((p) => [p.path, p]));
		const known = new Set([...sitePaths(), ...stats.keys()]);
		const nodes = [...known].map((path) => ({
			id: path,
			label: labelFor(path),
			views: stats.get(path)?.views ?? 0,
			visitors: stats.get(path)?.visitors ?? 0
		}));
		const links = [...known]
			.map((path) => ({ source: parentPath(path, known), target: path }))
			.filter((link) => link.source);
		return { nodes, links };
	});

	const busiest = $derived(
		[...graph.nodes]
			.filter((node) => node.views > 0)
			.sort((a, b) => b.views - a.views)
			.slice(0, BUSIEST_PAGES)
	);
	const chosen = $derived(graph.nodes.find((node) => node.id === selected));
	const total = $derived(pages.reduce((sum, p) => sum + p.views, 0));
	const count = (n) => n.toLocaleString('en-US');

	function pick(id) {
		selected = id === selected ? '' : id;
	}
</script>

<Seo title="Admin site map" noindex />

<PageSheet
	title="Admin site map"
	intro="Every RealTalk page, linked the way the site is built. Bigger means more views, a thicker ring means more people. Last {windowDays} days."
>
	{#snippet action()}
		<Button variant="outline" size="compact" href="/admin/ads">Our ads</Button>
	{/snippet}
	{#if status === 'checking'}
		<div class="admin">
			<div class="admin__graph"><Skeleton kind="block" label="Loading the site map" /></div>
			<aside class="admin__panel" aria-label="Page details">
				<h2 class="admin__title">Busiest pages</h2>
				<ol class="admin__list" aria-hidden="true">
					{#each { length: BUSIEST_PAGES }, i (i)}<li><ListRow compact loading /></li>{/each}
				</ol>
			</aside>
		</div>
	{:else if status === 'signed-out'}
		<EmptyState icon="lock" title="Sign in to see this page" note="Use your editor account.">
			{#snippet action()}
				<Button variant="outline" size="compact" href={signInHref()}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if status === 'denied'}
		<EmptyState
			icon="lock"
			title="This account isn’t an editor"
			note="Only RealTalk editors can open the admin site map."
		/>
	{:else if status === 'error'}
		<EmptyState icon="info" title="The site map didn’t load" note="Try again in a moment.">
			{#snippet action()}
				<Button variant="outline" size="compact" onclick={load}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<div class="admin">
			<div class="admin__graph">
				{#key theme.name}
					<SiteGraph
						nodes={graph.nodes}
						links={graph.links}
						{selected}
						onselect={pick}
						label="Site map: {count(graph.nodes.length)} pages, {count(total)} views"
					/>
				{/key}
			</div>
			<aside class="admin__panel" aria-label="Page details">
				{#if chosen}
					<h2 class="admin__title">{chosen.id}</h2>
					<p class="admin__stat">{count(chosen.views)} views</p>
					<p class="admin__stat">{count(chosen.visitors)} people</p>
					<Button variant="link" size="small" href={chosen.id}>Open page</Button>
				{:else}
					<h2 class="admin__title">Busiest pages</h2>
					{#if busiest.length}
						<ol class="admin__list">
							{#each busiest as node (node.id)}
								<li>
									<ListRow
										compact
										title={node.id}
										sub="{count(node.visitors)} people"
										amount="{count(node.views)} views"
										onclick={() => pick(node.id)}
									/>
								</li>
							{/each}
						</ol>
					{:else}
						<p class="admin__stat">No visits yet. They show up here as people browse.</p>
					{/if}
				{/if}
			</aside>
		</div>
	{/if}
</PageSheet>

<style>
	.admin {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--rt-space-4);
		height: fit-content;
	}

	.admin__graph {
		aspect-ratio: 4 / 3;
		height: 100%;
		width: 100%;
	}

	.admin__panel {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		height: 100%;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-card);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}

	.admin__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		overflow-wrap: anywhere;
	}

	.admin__stat {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.admin__list {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (min-width: 1024px) {
		.admin {
			grid-template-columns: 3fr 1fr;
		}
	}
</style>
