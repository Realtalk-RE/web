<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import MarketCard from '#lib/learn/markets/MarketCard.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import { recommended } from '#lib/learn/markets/data.js';

	// Elite members see RealTalk Recommends whenever they like. Everyone else gets one look a
	// month: counted in this browser until apps/server counts it on the account
	// (docs/server-todo.md §11). Reloading during the same visit doesn't use it up.
	const MIX = { cashflow: 'Cash flow', growth: 'Growth', balanced: 'Balanced' };

	let result = $state(null);
	let lookAllowed = $state(true);

	function useMonthlyLook() {
		const month = new Date().toISOString().slice(0, 7);
		const key = `rt-recommended-look:${month}`;
		try {
			if (sessionStorage.getItem(key)) return true;
			if (localStorage.getItem(key)) return false;
			localStorage.setItem(key, '1');
			sessionStorage.setItem(key, '1');
		} catch {
			// storage blocked: let them look
		}
		return true;
	}

	$effect(() => {
		recommended().then((r) => {
			result = r;
			if (r.viewerTier !== 'elite' && r.picks.length) lookAllowed = useMonthlyLook();
		});
	});

	const tier = $derived(result?.viewerTier ?? 'free');
</script>

<Seo
	title="RealTalk Recommends"
	description="The real estate markets RealTalk would look at now: a mix of cash flow, growth and safety, where people are moving."
/>

<PageSheet
	title="RealTalk Recommends"
	intro="The markets we’d look at now: a mix of cash flow, growth and safety, weighted toward where people are moving."
>
	<div class="rr">
		<Button variant="link" size="compact" href="/map#research">← All markets</Button>

		<MarketGate>
			{#if !result}
				<Skeleton kind="card" count={2} label="Loading our picks" />
			{:else if !result.picks.length}
				<EmptyState
					icon="star"
					title="Our picks are coming soon"
					note="In the meantime, take the quiz to find the markets that fit you."
				>
					{#snippet action()}
						<Button variant="primary" href="/map?ask=1#research">Find my market</Button>
					{/snippet}
				</EmptyState>
			{:else if tier !== 'elite' && !lookAllowed}
				<MarketGate
					need="elite"
					{tier}
					title="RealTalk Recommends is part of Elite"
					note="You’ve used this month’s free look. Elite members see our picks whenever they like, with why we picked each one."
				/>
			{:else}
				{#if !result.approved}
					<p class="rr__draft">Draft: not on the live site until David approves the list.</p>
				{/if}
				{#if tier !== 'elite'}
					<p class="rr__note">
						This is your free look for this month. Elite members see our picks anytime.
					</p>
				{/if}
				<ol class="rr__list">
					{#each result.picks as p (p.id)}
						<li>
							<div class="rr__mix"><Tag label={MIX[p.mix] ?? 'Pick'} kind="accent" /></div>
							<MarketCard market={p} />
							<p class="rr__why">{p.why}</p>
						</li>
					{/each}
				</ol>
			{/if}
		</MarketGate>
	</div>
</PageSheet>

<style>
	.rr {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rr__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: var(--rt-space-5);
		width: 100%;
	}
	.rr__list li {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rr__why,
	.rr__note,
	.rr__draft {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.rr__draft {
		padding: 0.5rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-weight: var(--rt-title-weight);
	}
</style>
