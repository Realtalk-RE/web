<script>
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import { relatedLinks } from '#lib/related.js';
	import { page } from '$app/state';
	import { afterNavigate, goto } from '$app/navigation';

	let { children } = $props();

	const opened = $derived(!!(page.params.id || page.params.stage));

	function showStage(tries = 20) {
		const stage = decodeURIComponent(location.hash.slice(1));
		if (!stage) return;
		const column = document.querySelector(`[data-stage="${CSS.escape(stage)}"]`);
		if (column) {
			column.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' });
			window.scrollTo({ top: 0, behavior: 'instant' });
		} else if (tries) requestAnimationFrame(() => showStage(tries - 1));
	}

	function close() {
		if (opened) goto('/deals', { reset: false });
	}

	afterNavigate(() => showStage());
</script>

<svelte:window onhashchange={() => showStage()} />

<DealsSheet
	active="pipeline"
	title="Deal funnel"
	intro="Move each deal from Analyze through Post closing. When it’s rented, add it to My doors in your profile."
	ruled={false}
>
	<div class="deals">
		<DealBoard />
		<RelatedLinks links={relatedLinks({ kind: 'deals' })} />
	</div>
</DealsSheet>

{#if opened}
	<Sheet open placement="full" label="Your deals" onclose={close}>
		{@render children()}
	</Sheet>
{:else}
	{@render children()}
{/if}

<style>
	.deals {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-6);
	}
</style>
