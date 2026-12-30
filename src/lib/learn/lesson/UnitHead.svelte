<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';

	let { eyebrow, title = '', reason = '', loading = false } = $props();
</script>

<header class="unit-head">
	<p class="unit-head__eyebrow">{eyebrow}</p>
	{#if loading}
		<div class="unit-head__title"><Skeleton width="12rem" /></div>
		<div class="unit-head__reason"><Skeleton width="16rem" /></div>
	{:else}
		<SectionHead {title} level={2} />
		{#if reason}<p class="unit-head__reason">{reason}</p>{/if}
	{/if}
</header>

<style>
	.unit-head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.unit-head__eyebrow,
	.unit-head__reason {
		margin: 0;
	}
	.unit-head__eyebrow {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.unit-head__title,
	.unit-head__reason {
		min-height: 1lh;
	}
	.unit-head__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.unit-head__reason {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	@media (max-width: 767px) {
		.unit-head {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--learn-bar-height, 0px) + var(--rt-space-2));
			z-index: calc(var(--rt-z-raised) + 2);
			align-items: center;
			gap: 0;
			padding: var(--rt-space-2) var(--rt-space-4);
			border: 2px solid var(--rt-blue);
			border-bottom-width: var(--rt-space-1);
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
			background: var(--rt-paper);
			text-align: center;
		}
		.unit-head :global(.rt-section-head) {
			justify-content: center;
			padding: 0;
		}
		.unit-head :global(h2) {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.unit-head__title {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
		.unit-head__reason {
			display: none;
		}
	}
</style>
