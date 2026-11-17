<script>
	/**
	 * RealTalk MonthlyRecap — canvas artboard 12 "Monthly recap". An owner shares their month:
	 * the author row (Verified owner seal), what came in (Display), what they kept (Up green,
	 * rule 02), a ledger where every line names its source (rule 03), and the bank match.
	 *
	 * lines: [{ label, value, source }]
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		avatarSrc = '',
		handle = '',
		verified = false,
		meta = '',
		period = '',
		total = '',
		kept = '',
		lines = [],
		check = ''
	} = $props();
</script>

<article class="rt-recap">
	<div class="rt-recap__author">
		<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
		<span class="rt-recap__author-words">
			<span class="rt-recap__handle">
				<b>{handle}</b>
				{#if verified}<Badge kind="verified-owner" />{/if}
			</span>
			{#if meta}<span class="rt-recap__soft">{meta}</span>{/if}
		</span>
	</div>

	<div class="rt-recap__headline">
		{#if period}<span class="rt-recap__soft-body">{period}</span>{/if}
		<span class="rt-recap__total">{total}</span>
		{#if kept}
			<span class="rt-recap__kept"><Icon name="trend-up" size={18} stroke={2.5} />{kept}</span>
		{/if}
	</div>

	<div class="rt-recap__ledger">
		{#each lines as line (line.label)}
			<div class="rt-recap__line">
				<span>{line.label}</span>
				<b>{line.value}</b>
				{#if line.source}<span class="rt-recap__source">{line.source}</span>{/if}
			</div>
		{/each}
	</div>

	{#if check}
		<span class="rt-recap__check"><Icon name="check" size={16} />{check}</span>
	{/if}
</article>

<style>
	.rt-recap {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-recap__author {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-recap__author-words {
		display: flex;
		flex-direction: column;
	}
	.rt-recap__handle {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
	.rt-recap__soft,
	.rt-recap__source,
	.rt-recap__check {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-recap__soft-body {
		color: var(--rt-ink-2);
	}

	.rt-recap__headline {
		display: flex;
		flex-direction: column;
	}
	.rt-recap__total {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-recap__kept {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: 600;
		color: var(--rt-up);
	}

	.rt-recap__ledger {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
	}
	.rt-recap__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 2px 1rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-recap__line b {
		text-align: right;
	}
	.rt-recap__source {
		grid-column: span 2;
	}

	.rt-recap__check {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
	}
	.rt-recap__check :global(svg) {
		color: var(--rt-up);
	}
</style>
