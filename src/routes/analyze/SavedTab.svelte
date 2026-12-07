<script>
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import { ALERTS, readAlerts, writeAlert } from '#lib/calculators/alerts.js';
	import { findCalculator } from '#lib/calculators/index.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { savedLabel, addressKey } from '#lib/calculators/savedProperties.js';
	import {
		listResults,
		removeResult,
		clearResults,
		resultHref
	} from '#lib/calculators/pastResults.js';

	/** The Saved tab on /analyze: saved properties, side by side, and past results. */
	let { saved = [], onrun } = $props();

	const MAX_COMPARE = 3;
	let picked = $state([]);
	let results = $state([]);
	let alerts = $state({});

	onMount(() => {
		results = listResults();
		alerts = readAlerts();
	});

	const day = (iso) =>
		iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
	const money = (v) => formatValue(Number(v) || 0, 'money');

	function togglePick(p) {
		const key = addressKey(p.address);
		picked = picked.includes(key)
			? picked.filter((k) => k !== key)
			: [...picked, key].slice(-MAX_COMPARE);
	}

	// Each property run through the same three calculators, so the columns line up.
	const COMPARE_BY = ['cash-flow', 'cap-rate', 'dscr'];
	const compared = $derived(
		picked
			.map((key) => saved.find((p) => addressKey(p.address) === key))
			.filter(Boolean)
			.map((p) => ({
				p,
				runs: COMPARE_BY.map((id) => {
					const r = findCalculator(id)?.run(p);
					return r && `${formatValue(r.value, r.format)}${r.per ?? ''}`;
				}),
				cash: findCalculator('cash-flow')?.run(p).value ?? 0
			}))
	);
	const best = $derived(
		compared.length > 1 ? Math.max(...compared.map((c) => c.cash)) : Number.NaN
	);
	const rows = $derived([
		{ label: 'Price', cells: compared.map((c) => money(c.p.price)) },
		{ label: 'Rent', cells: compared.map((c) => `${money(c.p.rent)}/mo`) },
		...COMPARE_BY.map((id, i) => ({
			label: findCalculator(id)?.name ?? id,
			cells: compared.map((c) => c.runs[i] ?? '—'),
			lead: i === 0
		}))
	]);

	// The numbers a past result was run with that say which house it was.
	const KEY_NUMBERS = [
		['price', 'Price'],
		['value', 'Value'],
		['rent', 'Rent'],
		['sqft', 'Sq ft']
	];
	const keyNumbers = (r) =>
		KEY_NUMBERS.filter(([k]) => r.values[k])
			.slice(0, 2)
			.map(([k, label]) =>
				k === 'sqft'
					? `${Number(r.values[k]).toLocaleString('en-US')} sq ft`
					: `${label} ${money(r.values[k])}`
			)
			.join(' · ');
</script>

<section class="saved-tab" aria-labelledby="saved-props">
	<div id="saved-props"><SectionHead title="Your properties" /></div>
	{#if saved.length}
		{#if saved.length > 1}
			<p class="saved-tab__note">
				Pick up to {MAX_COMPARE} with Compare to see them side by side.
			</p>
		{/if}
		<div class="saved-tab__list" role="list">
			{#each saved as p (p.address)}
				{@const on = picked.includes(addressKey(p.address))}
				<div class="saved-tab__row" role="listitem">
					<span class="saved-tab__icon"><Icon name="home" size={18} stroke={1.75} /></span>
					<span class="saved-tab__words">
						<b>{savedLabel(p)}</b>
						{#if day(p.savedAt)}<span>Saved {day(p.savedAt)}</span>{/if}
					</span>
					{#if saved.length > 1}
						<Button
							variant={on ? 'tint' : 'outline'}
							size="compact"
							aria-pressed={on}
							onclick={() => togglePick(p)}
						>
							{#if on}<Icon name="check" size={16} />{/if} Compare
						</Button>
					{/if}
					<Button variant="tint" size="compact" onclick={() => onrun?.(p)}>Run it</Button>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState
			icon="home"
			title="No saved properties yet"
			note="Save a property on the Deals tab and it shows up here, ready to run again."
		/>
	{/if}
</section>

{#if compared.length > 1}
	<section class="saved-tab" aria-labelledby="saved-compare">
		<div id="saved-compare"><SectionHead title="Side by side" /></div>
		<div class="compare" style:--compare-cols={compared.length} role="table">
			<div class="compare__row compare__row--head" role="row">
				<span role="columnheader"></span>
				{#each compared as c (c.p.address)}
					<b role="columnheader">{c.p.address}</b>
				{/each}
			</div>
			{#each rows as row (row.label)}
				<div class="compare__row" role="row">
					<span role="rowheader">{row.label}</span>
					{#each row.cells as cell, i (i)}
						<span
							role="cell"
							class:compare__best={row.lead && compared[i].cash === best && best > 0}>{cell}</span
						>
					{/each}
				</div>
			{/each}
		</div>
		<p class="saved-tab__note">
			Each one run through Cash flow, Cap rate and DSCR loan with its own saved numbers. Blank boxes
			are estimated the same way the calculators do. The best cash flow is in green when it’s
			positive.
		</p>
	</section>
{/if}

<section class="saved-tab" aria-labelledby="saved-results">
	<div id="saved-results">
		<SectionHead title="Past results">
			{#snippet action()}
				{#if results.length}
					<Button variant="link" onclick={() => (results = clearResults())}>Clear all</Button>
				{/if}
			{/snippet}
		</SectionHead>
	</div>
	{#if results.length}
		<div class="saved-tab__list" role="list">
			{#each results as r (r.at)}
				<div class="saved-tab__row" role="listitem">
					<span class="saved-tab__icon">
						<Icon name={findCalculator(r.id)?.icon ?? 'calculator'} size={18} stroke={1.75} />
					</span>
					<span class="saved-tab__words">
						<b>{r.name}: <em class:saved-tab__up={r.up === true}>{r.value}</em></b>
						<span>{[keyNumbers(r), day(r.at)].filter(Boolean).join(' · ')}</span>
					</span>
					<Button
						variant="ghost"
						size="compact"
						aria-label="Remove this result"
						onclick={() => (results = removeResult(r.at))}
					>
						<Icon name="x" size={16} />
					</Button>
					<Button variant="tint" size="compact" href={resultHref(r)}>Open</Button>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState
			icon="receipt"
			title="No results yet"
			note="Every calculator you run shows up here, so you can open it again with the same numbers."
		/>
	{/if}
</section>

<section class="saved-tab" aria-labelledby="saved-alerts">
	<div id="saved-alerts"><SectionHead title="Email me" /></div>
	<div class="saved-tab__alerts">
		{#each ALERTS as a (a.id)}
			<Toggle
				title={a.label}
				subtitle={a.note}
				checked={alerts[a.id] === true}
				onchange={(on) => (alerts = writeAlert(a.id, on))}
			/>
		{/each}
	</div>
</section>

<style>
	.saved-tab {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.saved-tab__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.saved-tab__list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.saved-tab__row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.saved-tab__icon {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.75rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	.saved-tab__words {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.saved-tab__words b {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.saved-tab__words em {
		font-style: normal;
	}
	.saved-tab__words em.saved-tab__up {
		color: var(--rt-up);
	}
	.saved-tab__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.saved-tab__alerts {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.compare {
		display: flex;
		flex-direction: column;
		padding: 0.5rem 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		overflow-x: auto;
	}
	.compare__row {
		display: grid;
		grid-template-columns: 7rem repeat(var(--compare-cols), minmax(8rem, 1fr));
		gap: 0.75rem;
		padding: 0.625rem 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.compare__row + .compare__row {
		border-top: 1px solid var(--rt-line);
	}
	.compare__row [role='rowheader'] {
		color: var(--rt-ink-2);
	}
	.compare__row [role='cell'] {
		font-weight: 600;
	}
	.compare__row--head b {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.compare__best {
		color: var(--rt-up);
	}
	@media (max-width: 767px) {
		.saved-tab__row {
			flex-wrap: wrap;
		}
		.saved-tab__words {
			flex-basis: calc(100% - 2.75rem);
		}
		.compare__row {
			grid-template-columns: 5rem repeat(var(--compare-cols), minmax(6.5rem, 1fr));
			gap: 0.5rem;
		}
	}
</style>
