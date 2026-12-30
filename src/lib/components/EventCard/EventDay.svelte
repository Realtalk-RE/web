<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';

	let { date = '', weekday = '', loading = false, children } = $props();
</script>

<section class="rt-event-day" aria-label={loading ? undefined : `${weekday}, ${date}`}>
	<h2 class="rt-event-day__head">
		{#if loading}
			<Skeleton width="12rem" />
		{:else}
			{date} <span class="rt-event-day__weekday">{weekday}</span>
		{/if}
	</h2>
	<div class="rt-event-day__events">{@render children?.()}</div>
</section>

<style>
	.rt-event-day {
		position: relative;
		padding: 0 0 var(--rt-space-5) var(--rt-space-5);
		font-family: var(--rt-font-family);
	}
	.rt-event-day::before {
		content: '';
		position: absolute;
		top: 0.5rem;
		left: 0;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-bar-muted);
	}
	.rt-event-day::after {
		content: '';
		position: absolute;
		top: 1.25rem;
		bottom: -0.25rem;
		left: 0.25rem;
		border-left: 1px dashed var(--rt-bar-muted);
	}
	.rt-event-day__head {
		margin: 0 0 var(--rt-space-3);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-event-day__weekday {
		margin-left: var(--rt-space-1);
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.rt-event-day__events {
		display: grid;
		gap: var(--rt-space-3);
	}
</style>
