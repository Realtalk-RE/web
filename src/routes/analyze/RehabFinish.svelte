<script>
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { getDeal, setCheck } from '#lib/vault/deals.js';
	import { saveRehab } from '#lib/vault/rehabDeal.js';
	import { stepsFor } from '#lib/vault/steps.js';
	import ReviewDeal from './ReviewDeal.svelte';

	let { calculator, values, forum = 'Fixers', onpost } = $props();

	const linkedId = $derived(browser ? (page.url.searchParams.get('deal') ?? '') : '');
	const linked = $derived(linkedId ? getDeal(linkedId) : null);
	const postsDeal = $derived(
		linked?.stage === 'analyze' && !linked.forumPost && !linked.checks?.['second-opinion']
	);

	let address = $state(untrack(() => page.url.searchParams.get('address') ?? ''));
	let saved = $state.raw(null);
	let posting = $state(false);

	const now = $derived(JSON.stringify([values, linked ? '' : address.trim()]));
	const current = $derived(saved?.key === now);

	function add() {
		const done = saveRehab(calculator, values, {
			dealId: linked?.id ?? saved?.deal.id ?? '',
			address: linked ? '' : address
		});
		if (done) saved = { ...done, key: now };
	}

	function post() {
		if (!postsDeal) {
			posting = true;
			return;
		}
		setCheck(linked.id, 'repairs', true);
		const step = stepsFor(getDeal(linked.id), 'analyze').find((s) => s.id === 'second-opinion');
		goto(step?.actions?.[0]?.href ?? '/forums?forum=analyze-my-deal');
	}
</script>

<section class="rehab-finish" aria-labelledby="rehab-finish-title">
	<h2 id="rehab-finish-title">What do you want to do with this estimate?</h2>
	{#if linked}
		<p>This estimate is for {linked.title}.</p>
	{:else}
		<div class="rehab-finish__address">
			<Input
				label="Property address"
				placeholder="123 Main St, City, ST"
				autocomplete="street-address"
				bind:value={address}
			/>
			<p>Optional. It names your deal card and isn’t shown in the forums.</p>
		</div>
	{/if}
	<div class="rehab-finish__choices">
		<div>
			{#if current}
				<Button variant="primary" size="large" href="/deals#{saved.deal.stage}"
					><Icon name="arrow-right" size={20} /> See it in my Deal funnel</Button
				>
				<p role="status">
					{saved.kept
						? `Saved to ${saved.deal.title}. Its other numbers didn’t change.`
						: 'Deal card saved with this rehab budget.'}
				</p>
			{:else}
				<Button variant="primary" size="large" onclick={add}
					><Icon name="plus" size={20} />
					{saved
						? 'Update my deal card'
						: linked
							? 'Save to this deal'
							: 'Add to my Deal funnel'}</Button
				>
				<p>Track it through Analyze, Offer and Escrow.</p>
			{/if}
		</div>
		<div>
			<Button variant="primary" size="large" disabled={posting} onclick={post}
				><Icon name="chat" size={20} /> Post in the forums</Button
			>
			<p>
				{postsDeal
					? 'Ask other investors to check this deal.'
					: `Ask other investors in ${forum} to check your numbers.`}
			</p>
		</div>
	</div>
	{#if posting}
		<ReviewDeal {forum} {onpost} started oncancel={() => (posting = false)} />
	{/if}
</section>

<style>
	.rehab-finish {
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		border: 2px solid var(--rt-blue);
		border-radius: var(--rt-radius-well);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		color: var(--rt-ink);
	}
	.rehab-finish h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rehab-finish p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rehab-finish__address {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.rehab-finish__choices {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-4);
	}
	.rehab-finish__choices > div {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		text-align: center;
	}
	.rehab-finish__choices :global(.rt-button) {
		width: 100%;
	}
	@media (max-width: 767px) {
		.rehab-finish__choices {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
