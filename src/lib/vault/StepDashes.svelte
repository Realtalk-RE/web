<script>
	import { STEPS, VAULT_STEP } from './deals.js';

	/**
	 * Four dashes for the Deal Funnel's four steps (Analyze, Offer, Escrow, Closed). Dashes up
	 * to `reached` (1–4, 0 for none) are filled with color. `size` 'large' adds the step names
	 * and an optional count under each dash (`counts`, keyed by step id) for the top of the page;
	 * 'small' is the bare row on a deal card.
	 */
	let { reached = 0, size = 'small', counts = null, label = 'Progress' } = $props();

	const ALL = [...STEPS, VAULT_STEP];
	const current = $derived(ALL.find((s) => s.num === reached));
	const summary = $derived(
		current ? `${label}: step ${reached} of 4, ${current.label}` : `${label}: not started`
	);
</script>

<div
	class="dashes dashes--{size}"
	role={size === 'small' ? 'img' : undefined}
	aria-label={size === 'small' ? summary : undefined}
>
	<ol class="dashes__row" aria-label={size === 'large' ? summary : undefined}>
		{#each ALL as s (s.id)}
			<li class="dashes__step" class:dashes__step--on={s.num <= reached}>
				<span class="dashes__bar"></span>
				{#if size === 'large'}
					<span class="dashes__name">{s.num}. {s.label}</span>
					{#if s.id === VAULT_STEP.id}
						<a class="dashes__count dashes__vault" href="/portfolio">My doors</a>
					{:else if counts}
						<span class="dashes__count">{counts[s.id] ?? 0}</span>
					{/if}
				{/if}
			</li>
		{/each}
	</ol>
</div>

<style>
	.dashes__row {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
		font-family: var(--rt-font-family);
	}
	.dashes__step {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		min-width: 0;
	}
	.dashes__bar {
		display: block;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		transition: background-color 0.3s ease;
	}
	.dashes--large .dashes__bar {
		height: 0.5rem;
	}
	.dashes__step--on .dashes__bar {
		background: var(--rt-blue);
	}
	.dashes__name {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink-2);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.dashes__step--on .dashes__name {
		color: var(--rt-blue-text);
	}
	.dashes__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.dashes__vault {
		color: var(--rt-blue-text);
	}
	@media (prefers-reduced-motion: reduce) {
		.dashes__bar {
			transition: none;
		}
	}
</style>
