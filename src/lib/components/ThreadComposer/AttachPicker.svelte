<script>
	import Button from '../Button/Button.svelte';
	import EmptyState from '../EmptyState/EmptyState.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import SectionHead from '../SectionHead/SectionHead.svelte';
	import TopicRail from '../TopicRail/TopicRail.svelte';
	import AttachCard from './AttachCard.svelte';
	import BeforeAfterPhotos from './BeforeAfterPhotos.svelte';

	let {
		view = 'all',
		calculations = [],
		properties = [],
		uploadPhoto = undefined,
		onview,
		onpick,
		onphotos,
		onnewcalculation,
		onnewproperty = undefined,
		onsignin
	} = $props();

	const RAIL_LIMIT = 10;
	const GRID_LIMIT = 40;
	const VIEWS = [
		{ id: 'all', label: 'All' },
		{ id: 'calc', label: 'Calculations' },
		{ id: 'listing', label: 'Properties' },
		{ id: 'photos', label: 'Before and after' },
		{ id: 'poll', label: 'Vote' }
	];

	let query = $state('');
	let search = $state();

	const words = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));
	const textOf = (item) =>
		[item.title, item.value, item.note, item.date, item.search, ...(item.rows ?? []).flatMap((r) => [r.label, r.value])]
			.join(' ')
			.toLowerCase();
	const matching = (items) =>
		words.length
			? items.filter((item) => {
					const text = textOf(item);
					return words.every((word) => text.includes(word));
				})
			: items;

	const sections = $derived(
		[
			{
				id: 'calc',
				title: 'Your calculations',
				items: matching(calculations),
				total: calculations.length,
				add: 'New calculation',
				onadd: onnewcalculation,
				icon: 'calculator',
				empty: 'No calculations yet',
				note: 'Every calculator you run shows up here, ready to post.'
			},
			{
				id: 'listing',
				title: 'Properties',
				items: matching(properties),
				total: properties.length,
				add: 'Add a property',
				onadd: onnewproperty,
				icon: 'home',
				empty: 'No properties yet',
				note: 'Homes you save show up here, ready to post.'
			}
		].filter(
			(section) =>
				(view === 'all' || view === section.id) &&
				(words.length ? section.items.length : view !== 'all' || section.total || section.onadd)
		)
	);
	const asGrid = $derived(view !== 'all' || words.length > 0);

	function showMatches() {
		if (!['all', 'calc', 'listing'].includes(view)) onview?.('all');
	}

	function pick(item) {
		query = '';
		onpick?.(item);
	}

	function pickView(id) {
		if (id === 'photos' || id === 'poll') query = '';
		onview?.(id);
	}
</script>

{#snippet addTile(section)}
	<button type="button" class="rt-attach-picker__add" onclick={() => section.onadd()}>
		<span><Icon name="plus" size={20} /></span>
		{section.add}
	</button>
{/snippet}

<section class="rt-attach-picker" aria-label="Add to your post">
	<div
		class="rt-attach-picker__search"
		bind:this={search}
		oninput={showMatches}
		onfocusin={() => search.scrollIntoView({ block: 'start', behavior: 'smooth' })}
	>
		<Input
			kind="search"
			label="Search to add"
			placeholder="Search calculations and properties"
			bind:value={query}
		/>
	</div>

	<TopicRail label="What to post" topics={VIEWS} active={view} onchange={pickView} />

	{#if view === 'photos'}
		<BeforeAfterPhotos upload={uploadPhoto} {onsignin} ondone={onphotos} />
	{:else}
		{#each sections as section (section.id)}
			<div class="rt-attach-picker__section">
				<SectionHead title={section.title} level={3}>
					{#snippet action()}
						{#if !asGrid && section.items.length > 1}
							<Button
								variant="outline"
								size="small"
								aria-label="See all {section.title.toLowerCase()}"
								onclick={() => onview?.(section.id)}>See all</Button
							>
						{/if}
					{/snippet}
				</SectionHead>
				{#if asGrid && !section.total}
					<EmptyState icon={section.icon} title={section.empty} note={section.note}>
						{#snippet action()}
							{#if section.onadd}<Button onclick={() => section.onadd()}>{section.add}</Button>{/if}
						{/snippet}
					</EmptyState>
				{:else}
					<ul class:rt-attach-picker__grid={asGrid} class:rt-attach-picker__rail={!asGrid}>
						{#each section.items.slice(0, asGrid ? GRID_LIMIT : RAIL_LIMIT) as item (item.key)}
							<li><AttachCard {item} onpick={pick} /></li>
						{/each}
						{#if section.onadd && !words.length}<li>{@render addTile(section)}</li>{/if}
					</ul>
				{/if}
			</div>
		{/each}
		{#if words.length && !sections.length}
			<p class="rt-attach-picker__none" role="status">Nothing matches “{query.trim()}”.</p>
		{/if}
	{/if}
</section>

<style>
	.rt-attach-picker {
		--rt-bleed: var(--rt-space-4);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding-bottom: var(--rt-space-5);
	}
	.rt-attach-picker__search {
		scroll-margin-top: var(--rt-space-2);
	}
	.rt-attach-picker__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.rt-attach-picker__section + .rt-attach-picker__section {
		margin-top: var(--rt-space-2);
	}
	.rt-attach-picker ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-attach-picker li {
		min-width: 0;
	}
	.rt-attach-picker .rt-attach-picker__rail {
		display: flex;
		gap: var(--rt-space-2);
		margin-inline: calc(-1 * var(--rt-bleed));
		padding-inline: var(--rt-bleed);
		scroll-padding-inline: var(--rt-bleed);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.rt-attach-picker__rail::-webkit-scrollbar {
		display: none;
	}
	.rt-attach-picker__rail li {
		flex: none;
		width: 10.5rem;
		scroll-snap-align: start;
	}
	.rt-attach-picker__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.rt-attach-picker__add {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		min-height: 8rem;
		padding: var(--rt-space-3);
		border: 1px dashed var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: none;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-attach-picker__add span {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-attach-picker__add:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-attach-picker__none {
		margin: 0;
		padding-block: var(--rt-space-5);
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: center;
	}
</style>
