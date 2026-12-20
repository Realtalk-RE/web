<script>
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import { getDeal, setCheck } from '#lib/vault/deals.js';
	import { stepsFor } from '#lib/vault/steps.js';
	import DealPrompt from './DealPrompt.svelte';

	let { title = '' } = $props();

	let dismissed = $state(false);
	const deal = $derived.by(() => {
		const id = browser ? page.url.searchParams.get('deal') : null;
		return id ? getDeal(id) : null;
	});
	const show = $derived(
		!dismissed && deal?.stage === 'analyze' && !deal.forumPost && !deal.checks?.['second-opinion']
	);

	function moveOn() {
		setCheck(deal.id, 'repairs', true);
		const fresh = getDeal(deal.id);
		const post = stepsFor(fresh, fresh.stage).find((s) => s.id === 'second-opinion');
		goto(post?.actions?.[0]?.href ?? '/forums?forum=analyze-my-deal');
	}
</script>

{#if show}
	<div class="forum-next">
		<DealPrompt
			icon="chat"
			{title}
			note="Would you like other investors to check your price, numbers and rehab estimate? Post it in Review my deal."
			label="Yes, post it in the forums"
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
	.forum-next {
		padding-top: var(--rt-space-3);
	}
</style>
