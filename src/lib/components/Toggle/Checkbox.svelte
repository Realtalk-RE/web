<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Checkbox — canvas artboard 03, the sub-items under a Toggle ("Price cuts of 5%
	 * or more"). A 20px squircle: off is Paper with an Ink 2 edge, on is Blue with a heavy
	 * white check. 44px hit area.
	 */
	let { label = '', checked = $bindable(false), disabled = false, onchange } = $props();
</script>

<label class="rt-checkbox" class:rt-checkbox--disabled={disabled}>
	<span class="rt-checkbox__hit">
		<input type="checkbox" bind:checked {disabled} onchange={() => onchange?.(checked)} />
		<span class="rt-checkbox__box" class:rt-checkbox__box--on={checked}>
			{#if checked}<Icon name="check" size={14} stroke={3} />{/if}
		</span>
	</span>
	<span>{label}</span>
</label>

<style>
	.rt-checkbox {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		cursor: pointer;
	}
	.rt-checkbox--disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-checkbox__hit {
		position: relative;
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
	}

	.rt-checkbox input {
		position: absolute;
		inset: -0.75rem;
		width: 2.75rem;
		height: 2.75rem;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	.rt-checkbox__box {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.25rem;
		height: 1.25rem;
		box-sizing: border-box;
		border-radius: 0.375rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		border: 1px solid var(--rt-ink-2);
		color: var(--rt-on-cta);
		pointer-events: none;
	}
	.rt-checkbox__box--on {
		background: var(--rt-blue);
		border-color: var(--rt-blue);
	}

	.rt-checkbox input:focus-visible + .rt-checkbox__box {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
