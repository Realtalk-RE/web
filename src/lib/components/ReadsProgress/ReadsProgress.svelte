<script>
	let { used = 0, limit = 5, noun = 'stories', one = 'story' } = $props();

	const shown = $derived(Math.min(used, limit));
	const left = $derived(Math.max(limit - used, 0));
	const label = $derived(
		left === 0
			? `You've used your ${limit} free ${noun} this month`
			: left === 1
				? `Last free ${one} this month`
				: `${shown} of ${limit} free ${noun} used this month`
	);
</script>

<div class="rt-reads" role="img" aria-label={label}>
	<span class="rt-reads__dots" aria-hidden="true">
		{#each Array(limit) as _, index (index)}
			<span class="rt-reads__dot" class:rt-reads__dot--used={index < shown}></span>
		{/each}
	</span>
	<span class="rt-reads__label">{label}</span>
</div>

<style>
	.rt-reads {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		height: 1.5rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 600;
		white-space: nowrap;
	}

	.rt-reads__dots {
		display: inline-flex;
		gap: 0.25rem;
	}

	.rt-reads__dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}

	.rt-reads__dot--used {
		background: var(--rt-ink);
	}
</style>
