<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';

	let {
		title,
		intro = '',
		action,
		heading,
		toolbar,
		side,
		aside,
		asideOpen = false,
		ruled = true,
		compact = false,
		children
	} = $props();

	let sheet = $state();
	let asideEnd = $state(0);

	$effect(() => {
		if (!aside || !sheet) return;
		const measure = () => {
			const wide = sheet.querySelector('[data-past-aside]');
			asideEnd = wide
				? Math.round(wide.getBoundingClientRect().top - sheet.getBoundingClientRect().top)
				: 0;
		};
		measure();
		const watcher = new ResizeObserver(measure);
		watcher.observe(sheet);
		for (const part of sheet.querySelectorAll('.page__body')) watcher.observe(part);
		return () => watcher.disconnect();
	});
</script>

<main
	class="page"
	class:page--unruled={!ruled}
	class:page--aside={!!aside}
	class:page--aside-open={!!aside && asideOpen}
	class:page--aside-ends={asideEnd > 0}
	style:--aside-end="{asideEnd}px"
>
	<div
		bind:this={sheet}
		class="page__sheet"
		class:page__sheet--compact={compact}
		class:page__sheet--side={!!side}
	>
		<header class="page__head" class:page__head--bare={!title && !intro}>
			{#if title}<SectionHead
					{title}
					level={1}
					size={compact ? 'title' : 'display'}
					{action}
					{heading}
				/>{/if}
			{#if intro}<p class="page__intro">{intro}</p>{/if}
			{#if toolbar}<div class="page__toolbar">{@render toolbar()}</div>{/if}
		</header>
		{#if side}<div class="page__side">{@render side()}</div>{/if}
		<div class="page__body">
			{@render children?.()}
		</div>
	</div>
	{#if aside}
		<aside class="page__aside" inert={!asideOpen}>
			<div class="page__aside-inner">{@render aside()}</div>
		</aside>
	{/if}
</main>

<style>
	.page {
		width: 100%;
		margin: 0 auto;
		padding: 0 var(--rt-gutter) var(--rt-space-7);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.page__aside {
		display: none;
	}

	@media (min-width: 1200px) {
		.page--aside {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 0rem;
			align-items: start;
			padding-right: 0;
		}
		.page--aside-open {
			--past-aside: 17rem;
			grid-template-columns: minmax(0, 1fr) 17rem;
		}
		.page__aside {
			display: block;
			position: sticky;
			top: var(--rail-top, 0px);
			height: calc(100dvh - var(--rail-top, 0px));
			overflow: hidden;
			border-left: 1px solid transparent;
		}
		.page--aside-ends .page__aside {
			position: static;
			height: var(--aside-end);
		}
		.page--aside-open .page__aside {
			border-left-color: var(--rt-line);
		}
		.page__aside-inner {
			box-sizing: border-box;
			width: 17rem;
			height: 100%;
			padding: var(--rt-space-5) var(--rt-space-3);
			overflow-y: auto;
			opacity: 0;
			translate: var(--rt-space-4) 0;
		}
		.page--aside-open .page__aside-inner {
			opacity: 1;
			translate: 0 0;
		}
	}

	@media (min-width: 1200px) and (prefers-reduced-motion: no-preference) {
		.page--aside {
			transition: grid-template-columns var(--rt-motion-slow) var(--rt-motion-ease-out);
		}
		.page__aside {
			transition: top var(--rt-motion) ease-out;
		}
		.page__aside-inner {
			transition:
				opacity var(--rt-motion) ease-out,
				translate var(--rt-motion-slow) var(--rt-motion-ease);
		}
	}

	.page__sheet {
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.page__head {
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-4);
	}
	.page__head--bare {
		padding-top: 0;
	}
	.page__head--bare .page__toolbar {
		margin-top: 0;
	}
	.page--unruled .page__head {
		padding-bottom: var(--rt-space-2);
	}
	.page--unruled .page__body {
		padding-top: 0;
	}
	.page__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.page__intro {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.page__sheet--compact .page__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.75rem;
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-3);
	}
	.page__sheet--compact .page__head :global(.rt-section-head) {
		padding-bottom: 0;
	}
	.page__sheet--compact .page__body {
		padding-top: var(--rt-space-5);
	}
	.page__toolbar {
		display: flex;
		justify-content: flex-start;
		margin-top: var(--rt-space-4);
	}

	.page__body {
		--rt-container-inset: var(--rt-gutter);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-gutter);
	}

	.page__side {
		padding: 0 var(--rt-gutter) var(--rt-space-4);
	}

	@media (min-width: 1024px) {
		.page__sheet--side {
			display: grid;
			grid-template-columns: calc(8.25rem - var(--rt-gutter)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--rt-space-4);
		}
		.page__sheet--side > .page__head,
		.page__sheet--side > .page__body {
			grid-column: 2;
			min-width: 0;
		}
		.page__sheet--side > .page__head--bare {
			padding-block: var(--rt-space-6) 0;
		}
		.page__side {
			grid-area: 1 / 1 / span 2;
			margin-left: calc(var(--rt-gutter) * -1);
			padding: var(--rt-space-6) 0 var(--rt-space-6) var(--rt-space-1);
		}
	}

	@media (max-width: 767px) {
		.page {
			--rt-bleed: var(--rt-gutter);
			padding: 0 0 var(--rt-space-4);
		}
		.page__sheet {
			border: 0;
			background: none;
		}
		.page__head {
			padding: var(--rt-space-4) var(--rt-gutter);
		}
		.page__head--bare {
			padding-top: 0;
		}
		.page__head:has(.page__toolbar :global(.rt-sub-menu)) {
			display: flex;
			flex-direction: column;
			padding-top: var(--rt-space-1);
		}
		.page__toolbar:has(:global(.rt-sub-menu)) {
			order: -1;
			margin: 0 0 var(--rt-space-2);
		}
		.page__sheet--compact .page__head {
			padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-2);
		}
		.page__body {
			gap: var(--rt-space-5);
			padding: var(--rt-space-4) var(--rt-gutter);
		}
	}
</style>
