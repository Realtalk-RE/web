<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import SquadPanel from '#lib/squad/SquadPanel.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
</script>

<svelte:head><title>Deal pipeline · RealTalk</title></svelte:head>

<PageSheet title="Deal pipeline" intro="Move each deal from watchlist to owned." ruled={false}>
	<div class="deals">
		<div class="deals__board">
			<DealBoard />
		</div>
		<aside class="deals__squad" id="squad">
			<SquadPanel />
		</aside>
		<RelatedLinks links={relatedLinks({ kind: 'deals' })} />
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
	@media (prefers-reduced-motion: no-preference) {
		.deals__squad {
			animation: squad-enter var(--rt-motion-slow) var(--rt-motion-ease-out) var(--rt-motion-press)
				backwards;
		}
	}
	@keyframes squad-enter {
		from {
			opacity: 0;
			translate: var(--rt-space-8) 0;
		}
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
