<script>
	let { step = '', title, note = '', top, side, footer, children, onsubmit } = $props();

	let heading = $state();

	export function focusTitle() {
		window.scrollTo({ top: 0 });
		heading?.focus({ preventScroll: true });
	}

	function submit(event) {
		event.preventDefault();
		onsubmit?.();
	}
</script>

<div class="screen" class:screen--wide={side}>
	{#if top}<div class="screen__top">{@render top()}</div>{/if}
	<div class="screen__words">
		{#if step}<p class="screen__step">{step}</p>{/if}
		<h2 class="screen__title" tabindex="-1" bind:this={heading}>{title}</h2>
		{#if note}<p class="screen__note">{note}</p>{/if}
	</div>
	<form class="screen__form" novalidate onsubmit={submit}>
		<div class="screen__main">
			{@render children?.()}
			{#if footer}<div class="screen__foot">{@render footer()}</div>{/if}
		</div>
		{#if side}<div class="screen__side">{@render side()}</div>{/if}
	</form>
</div>

<style>
	.screen {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		width: 100%;
		max-width: var(--rt-width-read);
	}
	.screen--wide {
		max-width: var(--rt-width-wide);
	}
	.screen__top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.screen :global(.rt-button--link) {
		padding: 0;
	}
	.screen__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.screen__step,
	.screen__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.screen__step {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.screen__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		text-wrap: balance;
	}
	.screen__title:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.screen__form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-6);
	}
	.screen__main {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.screen__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: var(--rt-space-3);
	}
	@media (min-width: 1024px) {
		.screen--wide .screen__form {
			grid-template-columns: minmax(0, 1fr) 20rem;
		}
		.screen__side {
			position: sticky;
			top: var(--rt-space-5);
		}
	}
</style>
