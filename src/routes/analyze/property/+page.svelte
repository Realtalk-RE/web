<script>
	import { onMount, tick } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import StatementTable from '#lib/components/StatementTable/StatementTable.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { money, estimateNote } from '#lib/components/Calculator/cashFlow.js';
	import { addressKey, listSaved, saveProperty } from '#lib/calculators/savedProperties.js';
	import { propertyResult } from '#lib/calculators/propertyResult.js';
	import PropertyIntake from '../PropertyIntake.svelte';
	import PropertyTabs from '../PropertyTabs.svelte';
	import { page } from '$app/state';

	const CLOSE_HREF = '/analyze/cash-flow';

	const wanted = page.url.searchParams.get('saved');

	let property = $state(
		wanted ? (listSaved().find((p) => addressKey(p.address) === wanted) ?? null) : null
	);
	let saved = $state([]);
	let result = $state(null);
	let intake = $state();
	let heading = $state();

	const percent = (n) => `${n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}%`;
	const stats = $derived(
		result
			? [
					{
						label: 'Cash flow a month',
						value: money(result.cashFlow),
						tone: result.cashFlow > 0 ? 'up' : undefined
					},
					{ label: 'Cash invested', value: money(result.invested) },
					{ label: 'Cash on cash', value: percent(result.cashOnCash) },
					{ label: 'Cap rate', value: percent(result.capRate) }
				]
			: []
	);
	const rows = $derived(
		result
			? result.rows.map((row) => ({
					label: row.estimated ? `${row.label} (estimated)` : row.label,
					values: [money(row.lead ? row.amount : -row.amount)]
				}))
			: []
	);
	const summary = $derived(
		result
			? [
					{ label: 'Cash flow a month', value: money(result.cashFlow), strong: true },
					{ label: 'Cash flow a year', value: money(result.yearly) }
				]
			: []
	);

	onMount(() => {
		saved = listSaved();
	});

	async function run(found) {
		result = propertyResult(found);
		await tick();
		heading?.focus();
	}

	function another() {
		intake?.clear();
		result = null;
		if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
	}

	function onsave(found) {
		saved = saveProperty(found);
	}
</script>

<Seo
	title="Your property"
	description="Fill in a property's price, rent, loan and expenses and see its cash flow, cash on cash and cap rate."
/>

<PageSheet
	title="Your property"
	intro="Fill in what you know and see what the deal makes each month."
>
	<div class="property">
		<PropertyTabs active="property" />
		<div class="property__form" hidden={!!result}>
			<PropertyIntake bind:this={intake} bind:property {saved} {onsave} onrun={run} />
		</div>

		{#if result}
			<Surface as="section" aria-labelledby="property-result">
				<div class="property__result">
					<div bind:this={heading} tabindex="-1" class="property__title">
						<SectionHead title="Your numbers" level={2} />
					</div>
					<span id="property-result" class="property__sr">
						Results for {property?.address || 'your property'}
					</span>
					<StatStrip {stats} size="body" />
					<StatementTable columns={['Each month', 'Amount']} {rows} {summary} />
					<p class="property__note">{estimateNote(result)}. Change any number to see it move.</p>
					<div class="property__actions">
						<Button variant="primary" onclick={another}>Do another calculation</Button>
						<Button variant="outline" href={CLOSE_HREF}>Close</Button>
					</div>
				</div>
			</Surface>
		{/if}
	</div>
</PageSheet>

<style>
	.property {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.property__result {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.property__title {
		outline: none;
	}
	.property__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.property__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3);
	}
	.property__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
