<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { monthLabel } from '#lib/market/figures.js';

	let { sources = [], asOf = '', collapsed = false, loading = false } = $props();
</script>

{#snippet list()}
	{#each sources as s, i (s.name)}
		{#if s.url}<a href={s.url} rel="noopener" target="_blank">{s.name}</a>{:else}{s.name}{/if}{i <
		sources.length - 1
			? ', '
			: ''}
	{/each}
{/snippet}

{#if loading}
	<p class="source"><Skeleton width="16rem" /></p>
{:else if collapsed && sources.length}
	<details class="source source--fold">
		<summary
			>Sources · {sources.length}{#if monthLabel(asOf)}&nbsp;· Data as of {monthLabel(
					asOf
				)}{/if}</summary
		>
		<p class="source">{@render list()}</p>
	</details>
{:else if sources.length || asOf}
	<p class="source">
		{#if sources.length}
			Sources:
			{#each sources as s, i (s.name)}
				{#if s.url}<a href={s.url} rel="noopener" target="_blank">{s.name}</a
					>{:else}{s.name}{/if}{i < sources.length - 1 ? ', ' : ''}
			{/each}
		{/if}
		{#if monthLabel(asOf)}· Data as of {monthLabel(asOf)}{/if}
	</p>
{/if}

<style>
	.source {
		margin: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.source a {
		color: inherit;
	}
	.source--fold summary {
		cursor: pointer;
		width: fit-content;
	}
	.source--fold p {
		margin-top: var(--rt-space-2);
	}
</style>
