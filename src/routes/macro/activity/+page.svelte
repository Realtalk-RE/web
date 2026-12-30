<script>
	import MomentRow from '#lib/components/MomentRow/MomentRow.svelte';
	import ViewTabs from '#lib/components/ViewTabs/ViewTabs.svelte';
	import MacroHead from '#lib/macro/MacroHead.svelte';
	import { faceOf } from '#lib/macro/macro.js';
	import { MOMENTS, PEOPLE } from '#lib/macro/sample.js';

	const KINDS = [
		{ id: 'all', label: 'All' },
		{ id: 'votes', label: 'Votes' },
		{ id: 'deals', label: 'Deals' },
		{ id: 'posts', label: 'Posts' }
	];

	let kind = $state('all');

	const shown = $derived(MOMENTS.filter((moment) => kind === 'all' || moment.kind === kind));
</script>

<section>
	<MacroHead title="Activity" />
	<ViewTabs options={KINDS} active={kind} onchange={(next) => (kind = next)} label="Show" />
	<div>
		{#each shown as { who, kind: _, ...moment } (moment.time)}
			<MomentRow {...moment} who={PEOPLE[who].name} avatar={faceOf(who)} />
		{/each}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
</style>
