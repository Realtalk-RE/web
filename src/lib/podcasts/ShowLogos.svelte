<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { dragScroll } from '#lib/dragScroll.js';
	import { BRAND_LOGO, LOGO_SHOWS } from './showLogos.js';

	let { active = '' } = $props();

	let row = $state();

	$effect(() => {
		const picked = active && row?.querySelector('[aria-current="true"]');
		if (!picked) return;
		const tile = picked.getBoundingClientRect();
		const view = row.getBoundingClientRect();
		if (tile.left >= view.left && tile.right <= view.right) return;
		row.scrollLeft += tile.left - view.left - (view.width - tile.width) / 2;
	});
</script>

<nav class="show-logos__nav" aria-label="Our shows">
	<div class="show-logos__head">
		<div class="show-logos__words">
			<SectionHead title="Our show lineup" level={2} size="display" />
			<p>Topical shows geared towards your RE interests</p>
		</div>
		<img
			class="show-logos__brand"
			src={BRAND_LOGO.logo}
			alt={BRAND_LOGO.name}
			width="840"
			height="280"
		/>
	</div>
	<ul class="show-logos rt-bleed" bind:this={row} use:dragScroll>
		{#each LOGO_SHOWS as show (show.id)}
			<li>
				<a
					class="show-logos__tile"
					class:show-logos__tile--on={show.id === active}
					href={show.id === active ? '/podcasts' : `/podcasts?show=${show.id}`}
					aria-current={show.id === active ? 'true' : undefined}
					draggable="false"
				>
					<img src={show.logo} alt={show.name} width="840" height="280" draggable="false" />
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	.show-logos__nav {
		--rt-bleed: var(--rt-gutter);
		min-width: 0;
	}
	.show-logos__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		margin-bottom: var(--rt-space-4);
	}
	.show-logos__words {
		min-width: 0;
	}
	.show-logos__brand {
		flex: none;
		width: 8.5rem;
		height: auto;
	}
	.show-logos__head p {
		margin: var(--rt-space-1) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.show-logos {
		display: flex;
		gap: var(--rt-space-3);
		margin-block: 0;
		padding-block: var(--rt-space-1);
		list-style: none;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.show-logos::-webkit-scrollbar {
		display: none;
	}
	.show-logos li {
		flex: none;
		width: 16rem;
	}
	@media (min-width: 768px) {
		.show-logos__head {
			margin-inline: calc(var(--rt-space-4) - var(--rt-gutter));
		}
		.show-logos__brand {
			width: 15rem;
		}
		.show-logos {
			padding-inline: var(--rt-space-4);
			scroll-padding-inline: var(--rt-space-4);
		}
		.show-logos li {
			width: 20rem;
		}
	}
	@media (pointer: fine) {
		.show-logos {
			cursor: grab;
		}
		.show-logos:global([data-dragging]) {
			cursor: grabbing;
			user-select: none;
		}
	}
	.show-logos__tile {
		display: block;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.show-logos__tile--on {
		box-shadow: 0 0 0 3px var(--rt-cta);
	}
	.show-logos__tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}
	.show-logos__tile img {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
