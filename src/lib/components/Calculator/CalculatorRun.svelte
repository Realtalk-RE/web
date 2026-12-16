<script>
	/**
	 * RealTalk CalculatorRun — canvas artboard N6 "Analyze · Recent runs". A past run as one
	 * link: a 52px photo raised in a 3px Paper frame, the home in Body 600, the calculator,
	 * estimates and date in meta Ink 2, and the answer at the end (rule 02: Up green when
	 * positive, Ink when not).
	 */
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

	/* A 19px frame 3px around a 16px photo (nested radius: outer − inset). */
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
