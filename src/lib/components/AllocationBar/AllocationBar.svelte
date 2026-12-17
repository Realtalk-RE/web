<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Tag from '../Tag/Tag.svelte';
	import { cities } from '../Tag/cities.js';

	let { parts = [], label = '', loading = false } = $props();

	const LOADING_PARTS = 2;

	const FALLBACKS = ['var(--rt-ink)', 'var(--rt-blue)', 'var(--rt-ink-2)', 'var(--rt-line)'];
	const inkOf = (part, index) => cities[part.label]?.ink ?? FALLBACKS[index % FALLBACKS.length];
	const summary = $derived(label || parts.map((p) => `${p.label} ${p.share} percent`).join(', '));
</script>

<div class="rt-allocation">
	{#if loading}
		<div class="rt-allocation__bar"><Skeleton kind="block" height="0.5rem" /></div>
		<ul class="rt-allocation__legend">
			{#each { length: LOADING_PARTS }, i (i)}
				<li>
					<span class="rt-allocation__label"><Skeleton kind="block" width="6rem" height="2rem" /></span>
					<b class="rt-allocation__share"><Skeleton /></b>
				</li>
			{/each}
		</ul>
	{:else}
	<div class="rt-allocation__bar" role="img" aria-label={summary}>
		{#each parts as part, i (part.label)}
			<span
				class="rt-allocation__segment"
				style:background={inkOf(part, i)}
				style:width="{part.share}%"
			></span>
		{/each}
	</div>
	<ul class="rt-allocation__legend">
		{#each parts as part, i (part.label)}
			<li>
				<span class="rt-allocation__label">
					<Tag kind="city" label={part.label} tone={inkOf(part, i)} />
				</span>
				{#if part.note}<span class="rt-allocation__note">{part.note}</span>{/if}
				<b class="rt-allocation__share">{part.share}%</b>
			</li>
		{/each}
	</ul>
	{/if}
</div>

<style>
	.rt-allocation {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}

	.rt-allocation__bar {
		display: flex;
		height: 0.5rem;
		gap: 2px;
	}
	.rt-allocation__segment {
		min-width: 0.25rem;
	}
	.rt-allocation__segment:first-child {
		border-radius: var(--rt-radius-pill) 0 0 var(--rt-radius-pill);
	}
	.rt-allocation__segment:last-child {
		border-radius: 0 var(--rt-radius-pill) var(--rt-radius-pill) 0;
	}
	.rt-allocation__segment:only-child {
		border-radius: var(--rt-radius-pill);
	}

	.rt-allocation__legend {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-allocation__legend li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-allocation__label {
		flex: 1;
		min-width: 0;
	}
	.rt-allocation__note {
		color: var(--rt-ink-2);
	}
	.rt-allocation__share {
		min-width: 3rem;
		text-align: right;
		font-weight: 600;
	}
</style>
