<script>
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { getDeal } from '#lib/vault/deals.js';
	import ReminderSheet from '#lib/vault/ReminderSheet.svelte';
	import { isSaved, saveDeal, savedDeal, savedHref } from './dealSave.svelte.js';

	let { calculator, values, title = '', label = 'Create deal card', onsave } = $props();

	let reminding = $state(null);

	const added = $derived(isSaved(calculator, values));
	const fromDeal = $derived.by(() => {
		const id = browser ? page.url.searchParams.get('deal') : null;
		return id ? getDeal(id) : null;
	});
	const ran = $derived.by(() => {
		try {
			const summary = calculator.run(values);
			return Number.isFinite(summary?.value);
		} catch {
			return false;
		}
	});

	const add = () => (onsave ? onsave() : saveDeal(calculator, values, title));
</script>

{#if browser && ran && (onsave || !fromDeal)}
	<section class="add-funnel" aria-label="Deal funnel">
		<h2 class="add-funnel__title">Track it!</h2>
		<div class="add-funnel__side">
			{#if added}
				<Button variant="primary" size="large" href={savedHref()}
					><Icon name="arrow-right" size={20} /> See your deal card</Button
				>
			{:else}
				<Button variant="primary" size="large" onclick={add}
					><Icon name="plus" size={20} /> {label}</Button
				>
			{/if}
			<img
				class="add-funnel__logo"
				src="/brand/real-talk-cartoon.png"
				alt="Real Talk Real Estate"
				width="720"
				height="240"
			/>
		</div>
		<span class="add-funnel__text">
			{#if added}
				<b>Deal card saved to your Deal funnel.</b>
				<span>The receipt is saved with it. Track it through Analyze, Offer and Escrow.</span>
				<span
					><Button variant="tint" size="compact" onclick={() => (reminding = savedDeal())}
						><Icon name="bell" size={16} /> Remind me to reach out</Button
					></span
				>
			{:else}
				<b>Create a deal card and move it to your watchlist in the deal funnel</b>
			{/if}
		</span>
	</section>
{/if}

<ReminderSheet bind:home={reminding} />

<style>
	.add-funnel {
		box-sizing: border-box;
		max-width: 30rem;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-3) var(--rt-space-4);
		padding: var(--rt-space-4);
		border: 2px solid var(--rt-blue);
		border-radius: var(--rt-radius-well);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}
	.add-funnel__title {
		grid-column: 1 / -1;
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-weight-semibold);
		text-align: center;
		color: var(--rt-ink);
	}
	.add-funnel__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.add-funnel__text b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 400;
	}
	.add-funnel__text span {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.add-funnel__side {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.add-funnel__logo {
		width: auto;
		height: var(--rt-space-8);
	}
	@media (max-width: 479px) {
		.add-funnel {
			column-gap: var(--rt-space-3);
		}
		.add-funnel__text b {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.add-funnel__text span {
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
		}
	}
</style>
