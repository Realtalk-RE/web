<script>
	let { label, onmove, children } = $props();

	let box = $state();
	let bar = $state();
	let content = $state(0);
	let room = $state(0);
	let more = $state(false);

	function measure() {
		content = box.scrollWidth;
		room = box.clientWidth;
		look();
	}

	function look() {
		more = box.scrollLeft + box.clientWidth < box.scrollWidth - 1;
	}

	$effect(() => {
		const watcher = new ResizeObserver(measure);
		watcher.observe(box);
		for (const child of box.children) watcher.observe(child);
		return () => watcher.disconnect();
	});

	function follow(from, to) {
		if (to && Math.abs(from.scrollLeft - to.scrollLeft) > 1) to.scrollLeft = from.scrollLeft;
	}
</script>

<div class="side" class:side--more={more}>
	<div
		bind:this={box}
		class="side__box"
		role="region"
		aria-label={label}
		tabindex="0"
		onscroll={() => {
			onmove?.();
			look();
			follow(box, bar);
		}}
	>
		{@render children?.()}
	</div>
	{#if content > room + 1}
		<div
			bind:this={bar}
			class="side__bar"
			aria-hidden="true"
			tabindex="-1"
			onscroll={() => follow(bar, box)}
		>
			<div style:width="{content}px"></div>
		</div>
	{/if}
</div>

<style>
	.side {
		min-width: 0;
	}
	.side__box {
		overflow-x: auto;
		scrollbar-width: none;
	}
	.side__box::-webkit-scrollbar {
		display: none;
	}
	.side__box:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.side__bar {
		position: sticky;
		z-index: var(--rt-z-sticky);
		bottom: 0;
		overflow-x: auto;
		background: var(--rt-paper);
	}
	.side__bar > div {
		height: 1px;
	}
	@media (pointer: coarse) {
		.side__bar {
			display: none;
		}
	}
</style>
