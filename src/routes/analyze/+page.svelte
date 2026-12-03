<script>
	import Seo from '#lib/Seo.svelte';
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import CalculatorGroup from './CalculatorGroup.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { analyzeTabs, groupedCalculators, prefillHref } from '#lib/calculators/index.js';
	import { useClerkContext } from 'svelte-clerk';
	import {
		canSave,
		listSaved,
		saveProperty,
		SIGN_UP_HREF
	} from '#lib/calculators/savedProperties.js';
	import { listResults } from '#lib/calculators/pastResults.js';
	import { currentPartner } from '#lib/calculators/partners.js';
	import PropertyIntake from './PropertyIntake.svelte';
	import LookItUp from './LookItUp.svelte';
	import SavedTab from './SavedTab.svelte';

	const groups = groupedCalculators();
	const TAB_IDS = analyzeTabs.map((t) => t.id);

	let tab = $state('deal');
	let property = $state(null);
	let saved = $state([]);
	const ctx = useClerkContext();
	let mounted = $state(false);
	let resultCount = $state(0);
	// Saving takes a free account; every calculator runs without one.
	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	let query = $state('');
	let openId = $state(null);
	let panel = $state();

	const tabGroups = $derived(groups.filter((g) => g.tab === tab));

	onMount(() => {
		saved = listSaved();
		mounted = true;
		resultCount = listResults().length;
		// A partner's link (?partner=) is remembered for the visit.
		currentPartner(new URL(location.href));
		const asked = new URLSearchParams(location.search).get('tab');
		if (TAB_IDS.includes(asked)) tab = asked;
	});

	// Keep the tab in the address (?tab=plan) so a link or a refresh lands on it.
	function pickTab(id) {
		tab = id;
		openId = null;
		const url = new URL(location.href);
		if (id === 'deal') url.searchParams.delete('tab');
		else url.searchParams.set('tab', id);
		goto(url, { replaceState: true, reset: false });
	}

	function onsave(p) {
		saved = saveProperty(p);
	}

	// A saved property fills the form on the Deals tab (the form reads it when it opens).
	function runSaved(p) {
		property = { ...p };
		pickTab('deal');
	}

	const href = (group, c) =>
		!group.prefill || group.prefill.includes(c.id) ? prefillHref(c, property) : `/analyze/${c.id}`;
	const linksFor = (group, list = group.calculators) =>
		list.map((c) => ({ id: c.id, name: c.name, note: c.note, icon: c.icon, href: href(group, c) }));

	const words = $derived(query.trim().toLowerCase().split(/\s+/).filter(Boolean));
	const results = $derived(
		groups.flatMap((g) =>
			linksFor(
				g,
				g.calculators.filter((c) =>
					words.every((w) =>
						`${c.name} ${c.note ?? ''} ${c.id} ${g.title}`.toLowerCase().includes(w)
					)
				)
			)
		)
	);

	async function toggle(id) {
		openId = openId === id ? null : id;
		if (!openId) return;
		await tick();
		panel?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	}
</script>

<Seo
	title="Analyze a deal"
	description="Free real estate calculators: cash flow, BRRRR, house hacking, flips, Section 8, DSCR and more. Every number shows its source."
/>

<PageSheet
	compact
	title="Analyze"
	intro="Run any house through every way to use it, or plan your next move."
>
	<SegmentedControl
		label="Kinds of tools"
		options={analyzeTabs}
		active={words.length ? '' : tab}
		onchange={(id) => {
			query = '';
			pickTab(id);
		}}
	/>

	<Input
		kind="search"
		placeholder="Find a calculator, like “BRRRR” or “taxes”"
		bind:value={query}
	/>

	{#if words.length}
		<section class="analyze__section" aria-label="Matching calculators">
			{#if results.length}
				<CalculatorGroup label="Matching calculators" links={results} />
			{:else}
				<p class="analyze__footnote">
					No calculator matches “{query}”. Try “rent”, “flip” or “offer”.
				</p>
			{/if}
		</section>
	{:else if tab === 'deal'}
		<PropertyIntake bind:property {saved} {onsave} />

		<section class="analyze__section" aria-label="Calculators">
			<div class="analyze__goals">
				{#each tabGroups as group (group.id)}
					{@const open = openId === group.id}
					<button
						type="button"
						class="goal"
						class:goal--open={open}
						aria-expanded={open}
						aria-controls="goal-{group.id}"
						onclick={() => toggle(group.id)}
					>
						<span class="goal__top">
							<span class="goal__badge"><Icon name={group.icon} size={22} stroke={1.75} /></span>
							<span class="goal__chevron"><Icon name="chevron-down" size={20} /></span>
						</span>
						<b>{group.title}</b>
						<span class="goal__intro">{group.intro}</span>
						<span class="goal__count">
							{group.calculators.length}
							{group.calculators.length === 1 ? 'calculator' : 'calculators'}
						</span>
					</button>
					{#if open}
						<div class="analyze__panel" id="goal-{group.id}" bind:this={panel}>
							<CalculatorGroup label={group.title} links={linksFor(group)} />
						</div>
					{/if}
				{/each}
			</div>
		</section>
	{:else if tab === 'lookup'}
		<LookItUp {property} />
	{:else if tab === 'saved'}
		<section class="analyze__section" aria-label="Saved">
			{#if !member}
				<EmptyState
					icon="home"
					title="Keep your deals with a free account"
					note={resultCount
						? `You’ve run ${resultCount} ${resultCount === 1 ? 'calculator' : 'calculators'} in this browser. A free account keeps them, saves your properties and lines them up side by side.`
						: 'Every calculator is free to run. A free account saves your properties and every result, so you can open them again with the same numbers.'}
				>
					{#snippet action()}
						<Button variant="primary" href={SIGN_UP_HREF}>Create a free account</Button>
					{/snippet}
				</EmptyState>
			{:else}
				<SavedTab {saved} onrun={runSaved} />
			{/if}
		</section>
	{:else}
		{#each tabGroups as group (group.id)}
			<section class="analyze__section" aria-labelledby="group-{group.id}">
				<div id="group-{group.id}"><SectionHead title={group.title} /></div>
				{#if group.intro}<p class="analyze__footnote">{group.intro}</p>{/if}
				<CalculatorGroup label={group.title} links={linksFor(group)} />
			</section>
		{/each}
	{/if}

	{#if property && tab !== 'saved' && tab !== 'lookup'}
		<p class="analyze__footnote">
			Calculators about a house open with {property.address || 'your property'}’s numbers filled in.
			Change any of them there.
		</p>
	{/if}
</PageSheet>

<style>
	.analyze__section {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	/* Three across. An open card's panel spans the full row right under it;
	   `dense` lets the cards after it fill the rest of that card's row. */
	.analyze__goals {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-auto-flow: row dense;
		gap: 1rem;
	}
	.goal {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
		min-height: 11rem;
		padding: 1.25rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		text-align: left;
		cursor: pointer;
	}
	.goal:hover {
		background: var(--rt-wash);
	}
	.goal:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.goal--open {
		box-shadow:
			var(--rt-shadow-lift),
			inset 0 0 0 2px var(--rt-blue);
	}
	.goal__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: 100%;
		margin-bottom: 0.5rem;
	}
	.goal__badge {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	.goal__chevron {
		display: flex;
		color: var(--rt-ink-2);
		transition: transform 0.2s ease;
	}
	.goal--open .goal__chevron {
		transform: rotate(180deg);
	}
	.goal b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.goal__intro,
	.goal__count,
	.analyze__footnote {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.goal__count {
		margin-top: auto;
		padding-top: 0.5rem;
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.analyze__panel {
		grid-column: 1 / -1;
		padding: 1.25rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	@media (max-width: 767px) {
		.analyze__goals {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.75rem;
		}
		.goal {
			min-height: 0;
			padding: 1rem;
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
		.goal__intro {
			display: none;
		}
		.analyze__panel {
			padding: 1rem;
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.goal__chevron {
			transition: none;
		}
	}
</style>
