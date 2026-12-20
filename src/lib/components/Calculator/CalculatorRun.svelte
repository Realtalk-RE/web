<script>
	import { money } from './cashFlow.js';

	let { href = '#', image = '', title = '', meta = '', cashFlow = 0 } = $props();
</script>

<a class="rt-calc-run" {href}>
	<span class="rt-calc-run__frame"><img src={image} alt="" /></span>
	<span class="rt-calc-run__words">
		<b>{title}</b>
		{#if meta}<span>{meta}</span>{/if}
	</span>
	<b class="rt-calc-run__value" class:rt-calc-run__value--up={cashFlow > 0}>
		{cashFlow > 0 ? '+' : ''}{money(cashFlow)}
	</b>
</a>

<style>
	.rt-calc-run {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-calc-run:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-calc-run__frame {
		flex: none;
		padding: var(--rt-space-1);
		border-radius: calc(var(--rt-radius-squircle-24) - 0.3125rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-calc-run__frame img {
		display: block;
		width: 3.25rem;
		height: 3.25rem;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.3125rem - 3px);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-calc-run__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.rt-calc-run__words b,
	.rt-calc-run__value {
		font-weight: 600;
	}
	.rt-calc-run__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-calc-run__value--up {
		color: var(--rt-up);
	}
</style>
