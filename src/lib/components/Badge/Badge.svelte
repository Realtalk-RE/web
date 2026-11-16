<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Badge — canvas artboard 11 "Badges · earned by proof, never bought". Rule 03:
	 * a badge is a sourced, dated claim; BadgeNote (same folder) shows the source.
	 *  - verified-owner: a Blue seal with a house, beside a handle (16 in posts, 18 in lists).
	 *  - verified-close: a Blue seal with a check. variant 'chip' puts it in a Wash pill with
	 *    its proof ("Verified close · recorded Nov 3, 2026").
	 *  - agent (any pro disclosure): an Ink 2-outlined pill with a briefcase and the role.
	 */
	let { kind = 'verified-owner', size = 16, variant = 'seal', label = '' } = $props();

	const names = {
		'verified-owner': 'Verified owner',
		'verified-close': 'Verified close',
		agent: 'Agent'
	};
	const text = $derived(label || names[kind] || '');
	const isSeal = $derived(kind === 'verified-owner' || kind === 'verified-close');
</script>

{#snippet seal(edge)}
	<svg class="rt-badge__seal" width={edge} height={edge} viewBox="0 0 24 24" aria-hidden="true">
		<path
			class="rt-badge__seal-ground"
			d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
		/>
		{#if kind === 'verified-owner'}
			<path class="rt-badge__seal-fill" d="M8.5 12.6 12 9.6l3.5 3V15.6h-7z" />
		{:else}
			<path class="rt-badge__seal-line" d="m9 12 2 2 4-4" />
		{/if}
	</svg>
{/snippet}

{#if isSeal && variant === 'chip'}
	<span class="rt-badge rt-badge--chip">{@render seal(16)}{text}</span>
{:else if isSeal}
	<span class="rt-badge rt-badge--seal" role="img" aria-label={text}>{@render seal(size)}</span>
{:else}
	<span class="rt-badge rt-badge--pro" class:rt-badge--pro-large={size >= 32}>
		<Icon name="briefcase" size={size >= 32 ? 14 : 12} stroke={size >= 32 ? 2 : 2.5} />{text}
	</span>
{/if}

<style>
	.rt-badge {
		display: inline-flex;
		align-items: center;
		flex: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink);
		white-space: nowrap;
	}

	.rt-badge__seal-ground {
		fill: var(--rt-cta);
	}
	.rt-badge__seal-fill {
		fill: var(--rt-on-cta);
	}
	.rt-badge__seal-line {
		fill: none;
		stroke: var(--rt-on-cta);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.rt-badge--chip {
		gap: 0.375rem;
		height: 1.75rem;
		padding: 0 0.75rem 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-badge--pro {
		gap: 0.25rem;
		height: 1.375rem;
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-ink-2);
	}
	.rt-badge--pro-large {
		height: 2rem;
		padding: 0 0.75rem;
		background: var(--rt-paper);
	}
</style>
