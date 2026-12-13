<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		icon = '',
		title = '',
		subtitle = '',
		selected = false,
		multiple = false,
		onselect
	} = $props();
</script>

<button
	type="button"
	class="rt-radio-card"
	class:rt-radio-card--selected={selected}
	role={multiple ? 'checkbox' : 'radio'}
	aria-checked={selected}
	onclick={onselect}
>
	<span class="rt-radio-card__icon" aria-hidden="true"><Icon name={icon} size={20} /></span>
	<span class="rt-radio-card__text">
		<span class="rt-radio-card__title">{title}</span>
		<span class="rt-radio-card__subtitle">{subtitle}</span>
	</span>
</button>

<style>
	.rt-radio-card {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		padding: 0.75rem 1rem;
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
		display: flex;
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
