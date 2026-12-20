<script>
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import { getDeal, setCheck } from '#lib/vault/deals.js';
	import { rehabStepHref } from '#lib/vault/steps.js';
	import DealPrompt from './DealPrompt.svelte';

	let { good = false, title = '' } = $props();

	let dismissed = $state(false);
	const deal = $derived.by(() => {
		const id = browser ? page.url.searchParams.get('deal') : null;
		return id ? getDeal(id) : null;
	});
	const show = $derived(good && !dismissed && deal?.stage === 'analyze' && !deal.checks?.numbers);

	function moveOn() {
		setCheck(deal.id, 'numbers', true);
		goto(rehabStepHref(deal));
	}
</script>

{#if show}
	<div class="deal-next">
		<DealPrompt
			icon="check"
			{title}
			note="Would you like to move forward to estimating the rehab?"
			label="Yes, estimate the rehab"
			strong
			onclick={moveOn}
		>
			{#snippet extra()}
				<Button variant="ghost" size="compact" onclick={() => (dismissed = true)}>Not now</Button>
			{/snippet}
		</DealPrompt>
	</div>
{/if}

<style>
	.deal-next {
		padding-top: var(--rt-space-3);
	}
</style>
