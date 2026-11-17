<script>
	let { label = '', sub = '', children } = $props();
</script>

<section class="rt-timeline-day">
	<h3 class="rt-timeline-day__head">
		<span class="rt-timeline-day__label">{label}</span>
		{#if sub}<span class="rt-timeline-day__sub">{sub}</span>{/if}
	</h3>
	<div class="rt-timeline-day__events">
		{@render children?.()}
	</div>
</section>

<style>
	.rt-timeline-day {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding-left: 1.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-timeline-day::before {
		content: '';
		position: absolute;
		top: 0.5rem;
		bottom: -1.5rem;
		left: 0.25rem;
		border-left: 1px dashed var(--rt-line);
	}
	.rt-timeline-day::after {
		content: '';
		position: absolute;
		top: 0.5rem;
		left: 0;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-ink-2);
	}
	.rt-timeline-day__head {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-timeline-day__sub {
		font-weight: var(--rt-body-weight);
		color: var(--rt-ink-2);
	}
	.rt-timeline-day__events {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
</style>
