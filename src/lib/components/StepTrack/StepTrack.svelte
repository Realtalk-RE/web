<script>
	import Icon from '../Icon/Icon.svelte';

	let { steps = [], picked = '', label = 'Steps', onpick } = $props();
</script>

{#snippet words(step)}
	<span class="rt-step-track__dot" aria-hidden="true">
		{#if step.state === 'done'}<Icon name="check" size={12} weight="bold" />{/if}
	</span>
	<span class="rt-step-track__words">
		<span class="rt-step-track__title">{step.title}</span>
		<span class="rt-step-track__status">{step.status}</span>
	</span>
{/snippet}

<ol class="rt-step-track" aria-label={label}>
	{#each steps as step (step.id)}
		<li
			class="rt-step-track__step rt-step-track__step--{step.state}"
			class:rt-step-track__step--picked={step.id === picked}
			aria-current={step.state === 'now' ? 'step' : undefined}
		>
			{#if onpick}
				<button
					type="button"
					class="rt-step-track__body"
					aria-pressed={step.id === picked}
					onclick={() => onpick(step.id)}
				>
					{@render words(step)}
				</button>
			{:else}
				<div class="rt-step-track__body">{@render words(step)}</div>
			{/if}
		</li>
	{/each}
</ol>

<style>
	.rt-step-track {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(9rem, 1fr);
		margin: calc(var(--rt-space-1) * -1);
		padding: var(--rt-space-1);
		overflow-x: auto;
		scrollbar-width: none;
		list-style: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		color: var(--rt-ink-2);
	}
	.rt-step-track::-webkit-scrollbar {
		display: none;
	}
	.rt-step-track__step {
		position: relative;
		min-width: 0;
	}
	.rt-step-track__step:not(:last-child)::before {
		content: '';
		position: absolute;
		top: calc(var(--rt-space-3) - 1px);
		right: var(--rt-space-2);
		left: calc(var(--rt-space-5) + var(--rt-space-2));
		height: 2px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-step-track__step--done:not(:last-child)::before {
		background: var(--rt-blue);
	}
	.rt-step-track__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		width: 100%;
		padding: 0 var(--rt-space-3) 0 0;
		border: 0;
		border-radius: var(--rt-space-2);
		background: none;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: start;
	}
	button.rt-step-track__body {
		cursor: pointer;
	}
	.rt-step-track__body:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 0;
	}
	.rt-step-track__dot {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		box-sizing: border-box;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		border: 2px solid var(--rt-line);
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-on-cta);
	}
	.rt-step-track__step--done .rt-step-track__dot {
		border-color: var(--rt-blue);
		background: var(--rt-blue);
	}
	.rt-step-track__step--now .rt-step-track__dot {
		border: 7px solid var(--rt-blue);
	}
	.rt-step-track__step--now:not(.rt-step-track__step--picked) .rt-step-track__dot,
	.rt-step-track__step--picked .rt-step-track__dot {
		box-shadow: 0 0 0 var(--rt-space-1) color-mix(in srgb, var(--rt-blue) 16%, transparent);
	}
	.rt-step-track__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-step-track__title {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.rt-step-track__step--done .rt-step-track__title,
	.rt-step-track__step--now .rt-step-track__title,
	.rt-step-track__step--picked .rt-step-track__title,
	button.rt-step-track__body:hover .rt-step-track__title {
		color: var(--rt-ink);
	}
	.rt-step-track__step--now .rt-step-track__status {
		font-weight: 600;
		color: var(--rt-blue-text);
	}

	@media (max-width: 40rem) {
		.rt-step-track {
			grid-auto-flow: row;
			grid-auto-columns: auto;
			grid-template-columns: minmax(0, 1fr);
			overflow: visible;
		}
		.rt-step-track__step:not(:last-child) {
			padding-bottom: var(--rt-space-4);
		}
		.rt-step-track__step:not(:last-child)::before {
			top: calc(var(--rt-space-5) + var(--rt-space-1));
			right: auto;
			bottom: var(--rt-space-1);
			left: calc(var(--rt-space-3) - 1px);
			width: 2px;
			height: auto;
		}
		.rt-step-track__body {
			flex-direction: row;
			gap: var(--rt-space-3);
			padding: 0;
		}
	}
</style>
