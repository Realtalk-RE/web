<script>
	let { title = '', note = '', mark, children } = $props();
</script>

<section class="rt-course-group" aria-label={title}>
	<header class="rt-course-group__head">
		{#if mark}<span class="rt-course-group__mark">{@render mark()}</span>{/if}
		<div class="rt-course-group__text">
			<h2 class="rt-course-group__title">{title}</h2>
			<p class="rt-course-group__note">{note}</p>
		</div>
	</header>
	<ul class="rt-course-group__rows">
		{@render children?.()}
	</ul>
</section>

<style>
	.rt-course-group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		box-sizing: border-box;
		height: 100%;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-course-group__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.rt-course-group__mark {
		display: inline-flex;
		flex: none;
	}
	.rt-course-group__text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.rt-course-group__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-course-group__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-course-group__rows {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
</style>
