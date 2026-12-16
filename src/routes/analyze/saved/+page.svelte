<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import StatementTable from '#lib/components/StatementTable/StatementTable.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import { ALERTS, readAlerts, writeAlert } from '#lib/calculators/alerts.js';
	import { findCalculator } from '#lib/calculators/index.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { listSaved, savedLabel, addressKey } from '#lib/calculators/savedProperties.js';
	import {
		listResults,
		removeResult,
		clearResults,
		resultHref
	} from '#lib/calculators/pastResults.js';
	import PropertyTabs from '../PropertyTabs.svelte';

	const MAX_COMPARE = 3;
	const COMPARE_BY = ['cash-flow', 'cap-rate', 'dscr'];
	const KEY_NUMBERS = [
		['price', 'Price'],
		['value', 'Value'],
		['rent', 'Rent'],
		['sqft', 'Sq ft']
	];

	let saved = $state([]);
	let picked = $state([]);
	let results = $state([]);
	let alerts = $state({});

	onMount(() => {
		saved = listSaved();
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
		compared.length > 1 ? compared.reduce((a, b) => (b.cash > a.cash ? b : a)) : null
	);
	const columns = $derived(['', ...compared.map((c) => c.p.address)]);
	const rows = $derived([
		{ label: 'Price', values: compared.map((c) => money(c.p.price)) },
		{ label: 'Rent', values: compared.map((c) => `${money(c.p.rent)}/mo`) },
		...COMPARE_BY.map((id, i) => ({
			label: findCalculator(id)?.name ?? id,
			values: compared.map((c) => c.runs[i] ?? '—')
		}))
	]);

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

<Seo
	title="Saved properties and results"
	description="Your saved properties side by side, the results you've run, and email alerts."
/>

<PageSheet title="Saved" intro="Your properties, side by side, and every result you've run.">
	<div class="saved">
		<PropertyTabs active="saved" />

		<section class="saved__section" aria-labelledby="saved-props">
			<div id="saved-props"><SectionHead title="Your properties" level={2} /></div>
			{#if saved.length}
				{#if saved.length > 1}
					<p class="saved__note">Pick up to {MAX_COMPARE} with Compare to see them side by side.</p>
				{/if}
				<div role="list">
					{#each saved as p (p.address)}
						{@const on = picked.includes(addressKey(p.address))}
						<div role="listitem">
							<ListRow title={savedLabel(p)} sub={day(p.savedAt) ? `Saved ${day(p.savedAt)}` : ''}>
								{#snippet leading()}
									<Icon name="home" size={18} stroke={1.75} />
								{/snippet}
								{#snippet trailing()}
									<span class="saved__actions">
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
										<Button
											variant="tint"
											size="compact"
											href="/analyze/property?saved={encodeURIComponent(addressKey(p.address))}"
											>Run it</Button
										>
									</span>
								{/snippet}
							</ListRow>
						</div>
					{/each}
				</div>
			{:else}
				<EmptyState
					icon="home"
					title="No saved properties yet"
					note="Save a property on the Your property tab and it shows up here, ready to run again."
				/>
			{/if}
		</section>

		{#if compared.length > 1}
			<section class="saved__section" aria-labelledby="saved-compare">
				<div id="saved-compare"><SectionHead title="Side by side" level={2} /></div>
				<StatementTable {columns} {rows} />
				<p class="saved__note">
					Each one run through Cash flow, Cap rate and DSCR loan with its own saved numbers. Blank
					boxes are estimated the same way the calculators do.
					{#if best && best.cash > 0}Best cash flow: {best.p.address}.{/if}
				</p>
			</section>
		{/if}

		<section class="saved__section" aria-labelledby="saved-results">
			<div id="saved-results">
				<SectionHead title="Past results" level={2}>
					{#snippet action()}
						{#if results.length}
							<Button variant="link" onclick={() => (results = clearResults())}>Clear all</Button>
						{/if}
					{/snippet}
				</SectionHead>
			</div>
			{#if results.length}
				<div role="list">
					{#each results as r (r.at)}
						<div role="listitem">
							<ListRow
								title="{r.name}: {r.value}"
								sub={[keyNumbers(r), day(r.at)].filter(Boolean).join(' · ')}
							>
								{#snippet leading()}
									<Icon name={findCalculator(r.id)?.icon ?? 'calculator'} size={18} stroke={1.75} />
								{/snippet}
								{#snippet trailing()}
									<span class="saved__actions">
										<Button
											variant="ghost"
											size="compact"
											aria-label="Remove this result"
											onclick={() => (results = removeResult(r.at))}
										>
											<Icon name="x" size={16} />
										</Button>
										<Button variant="tint" size="compact" href={resultHref(r)}>Open</Button>
									</span>
								{/snippet}
							</ListRow>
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

		<section class="saved__section" aria-labelledby="saved-alerts">
			<div id="saved-alerts"><SectionHead title="Email me" level={2} /></div>
			{#each ALERTS as a (a.id)}
				<Toggle
					title={a.label}
					subtitle={a.note}
					checked={alerts[a.id] === true}
					onchange={(on) => (alerts = writeAlert(a.id, on))}
				/>
			{/each}
		</section>
	</div>
</PageSheet>

<style>
	.saved {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.saved__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.saved__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.saved__actions {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
</style>
