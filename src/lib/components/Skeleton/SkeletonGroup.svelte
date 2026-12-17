<script>
	let { label = 'Loading', count = 1, children } = $props();
</script>

<div class="rt-skeleton-group" role="status" aria-label={label} aria-busy="true">
	<div class="rt-skeleton-group" aria-hidden="true" inert>
		{#each { length: count }, i (i)}{@render children?.(i)}{/each}
	</div>
</div>

<style>
	.rt-skeleton-group {
		display: contents;
	}
</style>
