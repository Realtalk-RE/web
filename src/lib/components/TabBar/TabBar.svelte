<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk TabBar — canvas artboards 04 / N6.
	 * size 'default' (04): a floating Paper pill on Lift, 64 × 48 tabs with 22px line icons,
	 *   the current one on Wash in Ink, the rest Ink 2.
	 * size 'full' (N6, the app): spans its container, 60px tabs sharing the width, 28px
	 *   Phosphor icons, Paper at 88% over a 16px blur. Resting tabs are Regular in Ink; the
	 *   current one is Fill in Ink over a 55% Blue Fill copy nudged down-right (two-tone).
	 * The canvas's tabs are Today, Podcasts, Analyze, Map, You (icons: today — or home at full
	 * size — podcasts, analyze, pin, account).
	 */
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
			{#if size === 'full' && current}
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
		padding: 0.375rem;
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

	/* Full — the app's bar (N6): stretches, frosted Paper, taller tabs, Ink glyphs. */
	.rt-tab-bar--full {
		display: flex;
		gap: 0;
		padding: 0 0 env(safe-area-inset-bottom, 0px);
		border-radius: 0;
		box-shadow: none;
		border-top: 1px solid var(--rt-line);
		background: color-mix(in srgb, var(--rt-paper) 88%, transparent);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
	}
	.rt-tab-bar--full .rt-tab-bar__tab {
		flex: 1;
		width: auto;
		height: 3.75rem;
		color: var(--rt-ink);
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
