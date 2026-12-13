<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import SquadPanel from '#lib/squad/SquadPanel.svelte';
	import { readSquad } from '#lib/squad/squad.js';

	let squad = $state({ members: [], assignments: {} });

	onMount(() => (squad = readSquad()));
</script>

<svelte:head><title>Deal pipeline · RealTalk</title></svelte:head>

<PageSheet
	title="Deal pipeline"
	intro="Move each deal from watchlist to owned, with your squad on it."
	ruled={false}
>
	<div class="deals">
		<div class="deals__board">
			<DealBoard {squad} onsquad={(next) => (squad = next)} />
		</div>
		<aside class="deals__squad" id="squad">
			<SquadPanel {squad} onchange={(next) => (squad = next)} />
		</aside>
	</div>
</PageSheet>

<style>
	.deals {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-6);
	}
	.deals__board,
	.deals__squad {
		min-width: 0;
	}
	.deals__squad {
		order: -1;
		scroll-margin-top: 6rem;
	}
	@media (min-width: 1024px) {
		.deals {
			grid-template-columns: minmax(0, 1fr) 20rem;
		}
		.deals__squad {
			order: 0;
		}
	}
</style>
