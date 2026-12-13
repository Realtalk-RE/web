<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Tag from '../Tag/Tag.svelte';

	let {
		title = '',
		href = '',
		sub = '',
		value = '',
		progress = null,
		onprogress,
		assignees = [],
		assign,
		actions,
		dragging = false,
		...rest
	} = $props();

	const complete = $derived(progress && progress.total > 0 && progress.done === progress.total);
</script>

<article class="rt-deal-card" class:rt-deal-card--dragging={dragging} {...rest}>
	<header class="rt-deal-card__head">
		{#if href}
			<a class="rt-deal-card__title" {href}>{title}</a>
		{:else}
			<b class="rt-deal-card__title">{title}</b>
		{/if}
		{#if progress}
			<button
				type="button"
				class="rt-deal-card__progress"
				class:rt-deal-card__progress--done={complete}
				onclick={() => onprogress?.()}
				aria-label="{progress.done} of {progress.total} steps done"
			>
				<Icon name={complete ? 'check' : 'clock'} size={14} />
				{progress.done}/{progress.total}
			</button>
		{/if}
	</header>
	{#if sub}<span class="rt-deal-card__sub">{sub}</span>{/if}
	{#if value}<span class="rt-deal-card__value">{value}</span>{/if}

	<div class="rt-deal-card__squad">
		<div class="rt-deal-card__rule">
			<span class="rt-deal-card__label"><Icon name="people" size={14} />Squad</span>
			{#if assign}{@render assign()}{/if}
		</div>
		{#if assignees.length}
			<ul class="rt-deal-card__people">
				{#each assignees as person (person.id)}
					<li>
						<span class="rt-deal-card__person">
							<Avatar size={20} src={person.src} seed={person.name} alt="" />
							{person.name}
						</span>
						<Tag label={person.role} />
					</li>
				{/each}
			</ul>
		{:else}
			<span class="rt-deal-card__empty">No one assigned</span>
		{/if}
	</div>

	{#if actions}<div class="rt-deal-card__actions">{@render actions()}</div>{/if}
</article>

<style>
	.rt-deal-card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		cursor: grab;
	}
	.rt-deal-card--dragging {
		opacity: 0.4;
	}

	.rt-deal-card__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.rt-deal-card__title {
		min-width: 0;
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.rt-deal-card__title:focus-visible,
	.rt-deal-card__progress:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-deal-card__progress {
		display: inline-flex;
		flex: none;
		align-items: center;
		gap: var(--rt-space-1);
		padding: 0 var(--rt-space-2);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-deal-card__progress--done {
		color: var(--rt-up);
	}
	.rt-deal-card__sub,
	.rt-deal-card__empty {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-deal-card__value {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-up);
	}

	.rt-deal-card__squad {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
	}
	.rt-deal-card__rule {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-1);
		border-bottom: 1px dashed var(--rt-line);
	}
	.rt-deal-card__label {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.rt-deal-card__people {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-deal-card__people li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-deal-card__person {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.rt-deal-card__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
	}
</style>
