<script>
	/**
	 * RealTalk SpouseLink — canvas artboard 12 "Spouse link". What a partner sees from a shared
	 * link, no account needed: the small lockup and "No account needed", who sent it, the
	 * photo (Squircle 40 − 8), the cost in one Display sentence, the plain breakdown, the
	 * "why buy it anyway" line, and one Ink action pinned to the bottom (radius 40 − 24).
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Logo from '../Logo/Logo.svelte';

	let {
		senderName = '',
		senderAvatarSrc = '',
		message = '',
		image = '',
		imageAlt = '',
		statement = '',
		breakdown = [], // [{ label, value }]
		caption = '',
		ctaLabel = 'Text a question',
		onclick
	} = $props();
</script>

<div class="rt-spouse-link">
	<header class="rt-spouse-link__top">
		<span class="rt-spouse-link__brand"><Logo kind="tile" size={24} /> realtalk</span>
		<span class="rt-spouse-link__soft">No account needed</span>
	</header>

	<div class="rt-spouse-link__body">
		<div class="rt-spouse-link__from">
			<Avatar src={senderAvatarSrc} seed={senderName} alt="" size={32} />
			<span class="rt-spouse-link__soft-body">{message || `${senderName} sent you a house`}</span>
		</div>
		{#if image}<img class="rt-spouse-link__photo" src={image} alt={imageAlt} />{/if}
		<h1 class="rt-spouse-link__statement">{statement}</h1>
		<div class="rt-spouse-link__breakdown">
			{#each breakdown as row (row.label)}
				<div class="rt-spouse-link__row"><span>{row.label}</span><b>{row.value}</b></div>
			{/each}
		</div>
		{#if caption}<span class="rt-spouse-link__soft-body">{caption}</span>{/if}
	</div>

	<footer class="rt-spouse-link__foot">
		<button type="button" class="rt-spouse-link__cta" {onclick}>{ctaLabel}</button>
	</footer>
</div>

<style>
	.rt-spouse-link {
		display: flex;
		flex-direction: column;
		height: 100%;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-spouse-link__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--rt-space-8) 1.5rem 1rem;
	}
	.rt-spouse-link__brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-body-size);
		font-weight: 600;
		letter-spacing: -0.045em;
	}
	.rt-spouse-link__soft {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-spouse-link__soft-body {
		color: var(--rt-ink-2);
	}

	.rt-spouse-link__body {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: 0 1.5rem;
	}
	.rt-spouse-link__from {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.rt-spouse-link__photo {
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-spouse-link__statement {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-spouse-link__breakdown {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
	}
	.rt-spouse-link__row {
		display: flex;
		justify-content: space-between;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-spouse-link__row b {
		font-weight: 600;
	}

	.rt-spouse-link__foot {
		padding: 1rem 1.5rem 2rem;
		border-top: 1px solid var(--rt-line);
	}
	/* A full-width action at the screen's edge: radius 40 − its 24px inset. */
	.rt-spouse-link__cta {
		width: 100%;
		height: 3rem;
		border: 0;
		border-radius: calc(var(--rt-radius-squircle-40) - 1.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	.rt-spouse-link__cta:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
