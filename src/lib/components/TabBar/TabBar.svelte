<script>
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	let { tabs = [], active = '', onchange, label = 'Main', size = 'default' } = $props();
</script>

<nav class="rt-tab-bar rt-tab-bar--{size}" aria-label={label}>
	{#each tabs as tab (tab.id)}
		{@const current = tab.id === active}
		<button
			type="button"
			class="rt-tab-bar__tab"
			onclick={() => onchange?.(tab.id)}
			aria-label={tab.label}
			aria-current={current ? 'page' : undefined}
		>
			{#if tab.avatar}
				<span class="rt-tab-bar__avatar" class:rt-tab-bar__avatar--current={current}>
					<Avatar
						src={tab.avatar.src}
						seed={tab.avatar.seed}
						alt=""
						size={size === 'full' ? 30 : 24}
					/>
				</span>
			{:else if size === 'full' && current}
				<span class="rt-tab-bar__glyph" aria-hidden="true">
					<span class="rt-tab-bar__echo"><Icon name={tab.icon} size={28} weight="fill" /></span>
					<Icon name={tab.icon} size={28} weight="fill" />
				</span>
			{:else}
				<Icon name={tab.icon} size={size === 'full' ? 28 : 22} />
			{/if}
		</button>
	{/each}
</nav>

<style>
	.rt-tab-bar {
		display: inline-flex;
		gap: 0.25rem;
		padding: var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-tab-bar__tab {
		width: 4rem;
		height: 3rem;
		padding: 0;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		color: var(--rt-ink-2);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-tab-bar__tab[aria-current='page'] {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	.rt-tab-bar__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-tab-bar--full {
		display: flex;
		gap: 0;
		margin: 0 1rem calc(0.5rem + env(safe-area-inset-bottom, 0px));
		padding: 0.25rem;
		border: 1px solid color-mix(in srgb, var(--rt-line) 70%, transparent);
		background: color-mix(in srgb, var(--rt-paper) 68%, transparent);
		-webkit-backdrop-filter: blur(24px) saturate(180%);
		backdrop-filter: blur(24px) saturate(180%);
	}
	.rt-tab-bar--full .rt-tab-bar__tab {
		flex: 1;
		width: auto;
		min-width: 0;
		height: 3.25rem;
		color: var(--rt-ink);
	}
	.rt-tab-bar--full .rt-tab-bar__tab[aria-current='page'] {
		background: color-mix(in srgb, var(--rt-ink) 8%, transparent);
	}
	@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
		.rt-tab-bar--full {
			background: var(--rt-paper);
		}
	}

	.rt-tab-bar__avatar {
		display: inline-flex;
		border-radius: var(--rt-radius-pill);
		box-shadow: 0 0 0 2px transparent;
	}
	.rt-tab-bar__avatar--current {
		box-shadow: 0 0 0 2px var(--rt-ink);
	}

	.rt-tab-bar__glyph {
		position: relative;
		display: inline-flex;
	}
	.rt-tab-bar__echo {
		position: absolute;
		inset: 0;
		display: inline-flex;
		color: var(--rt-blue);
		opacity: 0.55;
		transform: translate(2.4px, 2.4px);
	}
	.rt-tab-bar__glyph > :global(.rt-icon) {
		position: relative;
	}
</style>
