<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	let {
		title = '',
		sub = '',
		amount = '',
		amountSub = '',
		amountTone = 'quiet',
		divider = true,
		compact = false,
		loading = false,
		href = undefined,
		onclick = undefined,
		leading,
		trailing
	} = $props();

	const tag = $derived(href ? 'a' : onclick ? 'button' : 'div');
</script>

<svelte:element
	this={tag}
	class="rt-list-row"
	class:rt-list-row--divided={divider}
	class:rt-list-row--compact={compact}
	class:rt-list-row--action={!!href || !!onclick}
	{href}
	type={tag === 'button' ? 'button' : undefined}
	{onclick}
>
	{#if leading}<span class="rt-list-row__lead">{@render leading()}</span>{/if}
	<span class="rt-list-row__words">
		<span class="rt-list-row__title">{#if loading}<Skeleton width="60%" />{:else}{title}{/if}</span>
		{#if loading}<span class="rt-list-row__sub"><Skeleton width="40%" /></span>
		{:else if sub}<span class="rt-list-row__sub">{sub}</span>{/if}
	</span>
	{#if loading}
		<span class="rt-list-row__amounts"><span class="rt-list-row__amount"><Skeleton width="4rem" /></span></span>
	{:else if amount || amountSub}
		<span class="rt-list-row__amounts">
			{#if amount}<span class="rt-list-row__amount">{amount}</span>{/if}
			{#if amountSub}
				<span class="rt-list-row__sub rt-list-row__sub--{amountTone}">{amountSub}</span>
			{/if}
		</span>
	{/if}
	{#if trailing}<span class="rt-list-row__end">{@render trailing()}</span>{/if}
</svelte:element>

<style>
	.rt-list-row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		box-sizing: border-box;
		width: 100%;
		min-height: 3.25rem;
		padding: var(--rt-space-2) 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: left;
		text-decoration: none;
	}
	.rt-list-row--compact {
		min-height: 0;
		padding: var(--rt-space-1) 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-list-row--compact .rt-list-row__title {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.rt-list-row--divided {
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-list-row--divided:last-child {
		border-bottom: 0;
	}
	.rt-list-row--action {
		cursor: pointer;
	}
	.rt-list-row--action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-list-row__lead,
	.rt-list-row__end {
		flex: none;
		display: inline-flex;
		align-items: center;
	}
	.rt-list-row__words,
	.rt-list-row__amounts {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-list-row__words {
		flex: 1;
	}
	.rt-list-row__amounts {
		flex: none;
		align-items: flex-end;
		text-align: right;
	}
	.rt-list-row__title,
	.rt-list-row__amount {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
	.rt-list-row__title {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-list-row__sub {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-variant-numeric: tabular-nums;
	}
	.rt-list-row__sub--up {
		color: var(--rt-up);
	}
</style>
