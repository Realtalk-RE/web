<script>
	import ActionTile from '#lib/components/ActionTile/ActionTile.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import { TYPES, money, verdictFor } from './estimate.js';
	import { homeFacts, homeName } from './homes.js';

	let { home, onopen, onestimate } = $props();

	const name = $derived(homeName(home));
	const verdict = $derived(verdictFor(home.estimates));
</script>

<Surface as="article" aria-label={name} fill>
	<div class="home">
		<ListRow title={name} sub={homeFacts(home)} divider={false} onclick={onopen}>
			{#snippet leading()}
				<span class="home__photo">
					{#if home.image}<img src={home.image} alt="" />{:else}<Icon name="home" size={20} />{/if}
				</span>
			{/snippet}
			{#snippet trailing()}<Icon name="chevron-right" size={16} />{/snippet}
		</ListRow>
		<div class="home__tiles">
			{#each TYPES as { id, label, unit } (id)}
				{@const estimate = home.estimates[id]}
				<ActionTile
					{label}
					value={estimate ? money(estimate.amount) : ''}
					action={estimate ? '' : '+ Add'}
					actionIcon={estimate ? 'refresh' : ''}
					actionLabel={estimate
						? `Redo ${label} for ${name}, now ${money(estimate.amount)} ${unit}`
						: `Add ${label} for ${name}`}
					filled={!!estimate}
					onclick={() => onestimate(id)}
				/>
			{/each}
		</div>
		<p class="home__verdict home__verdict--{verdict.tone}">{verdict.text}</p>
	</div>
</Surface>

<style>
	.home {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.home__photo {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		overflow: hidden;
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.home__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.home__tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.home__verdict {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.home__verdict--up {
		color: var(--rt-up);
	}
	.home__verdict--down {
		color: var(--rt-error);
	}
</style>
