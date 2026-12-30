<script>
	import Icon from '../Icon/Icon.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';

	let {
		options = [],
		selected = [],
		multiple = false,
		layout = 'wrap',
		size = 'default',
		loading = false,
		label,
		onpick
	} = $props();

	const LOADING_OPTIONS = 3;
</script>

<div class="rt-choices rt-choices--{layout} rt-choices--{size}" role="group" aria-label={label}>
	{#if loading}
		{#each { length: LOADING_OPTIONS }, i (i)}
			<span class="rt-choices__option"><Skeleton width="3rem" /></span>
		{/each}
	{/if}
	{#each loading ? [] : options as option (option.id)}
		{@const on = selected.includes(option.id)}
		<button
			type="button"
			class="rt-choices__option"
			aria-pressed={on}
			onclick={() => onpick?.(option.id)}
		>
			<span>{option.label}</span>
			{#if on && size !== 'small'}
				<Icon name="check" size={16} stroke={2.4} />
			{:else if multiple}
				<Icon name="plus" size={16} />
			{/if}
		</button>
	{/each}
</div>

<style>
	.rt-choices {
		display: flex;
		flex-wrap: wrap;
		align-content: flex-start;
		gap: 0.5rem;
	}
	.rt-choices--column {
		flex-direction: column;
		flex-wrap: nowrap;
	}
	.rt-choices__option {
		display: inline-flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 2.75rem;
		box-sizing: border-box;
		padding: 0.75rem 1rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-align: left;
		cursor: pointer;
		transition:
			background-color var(--rt-motion-press) ease-out,
			color 120ms ease-out;
	}
	.rt-choices--small .rt-choices__option {
		position: relative;
		min-height: 2rem;
		padding: var(--rt-space-1) var(--rt-space-3);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
	.rt-choices--small .rt-choices__option::after {
		content: '';
		position: absolute;
		inset: -0.25rem 0;
	}
	.rt-choices__option[aria-pressed='true'] {
		background: var(--rt-ink);
		color: var(--rt-paper);
	}
	.rt-choices__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-choices__option {
			transition: none;
		}
	}
</style>
