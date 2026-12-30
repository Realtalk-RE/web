<script>
	let { title, intro = '', children } = $props();
</script>

<header class="macro-head">
	<div class="macro-head__words">
		<h1 class="rt-h4">{title}</h1>
		{#if intro}<p>{intro}</p>{/if}
		<p>Sample numbers, not real data.</p>
	</div>
	{@render children?.()}
</header>

<style>
	.macro-head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-2) var(--rt-space-5);
	}
	h1,
	p {
		margin: 0;
	}
	p {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
</style>
