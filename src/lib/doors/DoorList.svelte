<script>
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import DoorCard from './DoorCard.svelte';
	import DoorTable from './DoorTable.svelte';
	import DoorTotals from './DoorTotals.svelte';
	import OriginalTable from './OriginalTable.svelte';
	import { FUTURE_HOUSES, futureTrack } from './future.js';
	import { ADD, IMPORT, IMPORT_FILL } from './links.js';

	let {
		houses = [],
		properties = [],
		sheets = [],
		editable = true,
		loading = false,
		saving = false,
		unfinished = 0,
		onsheet,
		oncard
	} = $props();

	const VIEWS = [
		{ id: 'table', label: 'Real Talk display' },
		{ id: 'original', label: 'My original display' }
	];
	let view = $state('table');
	let openId = $state('');
	const opened = $derived(houses.find((house) => house.id === openId) ?? null);
	const original = $derived(view === 'original' && editable && !loading);
	const empty = $derived(!loading && !houses.length);
	const open = (house) => (house.future ? goto(ADD) : (openId = house.id));
</script>

<section class="doors" aria-label="My doors">
	<div class="doors__head">
		<h2>Detailed look</h2>
		{#if editable}
			<SegmentedControl
				fit
				size="small"
				label="How to show your properties"
				options={VIEWS}
				active={view}
				onchange={(id) => (view = id)}
			/>
			<div class="doors__actions">
				<Button size="compact" variant="outline" href={ADD}>Add a property</Button>
				<Button size="compact" variant="outline" href={IMPORT}>
					{unfinished ? 'Finish import' : 'Import portfolio'}
				</Button>
			</div>
		{/if}
	</div>
	{#if unfinished && editable}
		<p class="doors__notice">
			{unfinished} from your spreadsheet still {unfinished === 1 ? 'needs' : 'need'} a few details.
			<a href={IMPORT_FILL}>Finish import</a>
		</p>
	{/if}
	<div class="rt-bleed rt-bleed--flush" class:doors__table={!original}>
		{#if original}
			<div class="doors__original">
				<OriginalTable {sheets} {houses} {saving} onopen={open} onchange={onsheet} />
			</div>
		{:else}
			<DoorTable
				houses={empty ? FUTURE_HOUSES : houses}
				properties={empty ? futureTrack() : properties}
				{editable}
				{loading}
				onopen={open}
			/>
		{/if}
	</div>
	<DoorTotals {houses} {loading} />
</section>

<DoorCard house={opened} {editable} {saving} {oncard} onclose={() => (openId = '')} />

<style>
	.doors {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.doors__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.doors__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.doors__notice {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.doors__notice a {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
	}
	@media (min-width: 768px) {
		.doors__table {
			--rt-bleed: 0px;
		}
	}
	.doors__original {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.doors__original > :global(p) {
		padding: 0 var(--rt-gutter);
	}
</style>
