<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk RadioCard — icon + title + subtitle, selectable row (radio semantics, card
	 * look). Used by the Filters sheet for Strategy (Cash flow / Appreciation / Fix and
	 * refinance), but generic enough for any single-select list of a few rich options.
	 */
	let { icon = '', title = '', subtitle = '', selected = false, onselect } = $props();
</script>

<button
	type="button"
	class="rt-radio-card"
	class:rt-radio-card--selected={selected}
	role="radio"
	aria-checked={selected}
	onclick={onselect}
>
	<span class="rt-radio-card__icon" aria-hidden="true"><Icon name={icon} /></span>
	<span class="rt-radio-card__text">
		<span class="rt-radio-card__title">{title}</span>
		<span class="rt-radio-card__subtitle">{subtitle}</span>
	</span>
</button>

<style>
	.rt-radio-card {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		width: 100%;
		padding: 0.875rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		border: 1px solid var(--rt-line);
		background: var(--rt-paper);
		cursor: pointer;
		text-align: left;
	}

	.rt-radio-card--selected {
		border-color: var(--rt-ink);
	}

	.rt-radio-card__icon {
		font-size: 1.25rem;
		color: var(--rt-ink);
	}

	.rt-radio-card__text {
		display: flex;
		flex-direction: column;
	}

	.rt-radio-card__title {
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-radio-card__subtitle {
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
</style>
