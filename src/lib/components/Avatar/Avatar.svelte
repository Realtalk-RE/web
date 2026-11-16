<script>
	/**
	 * RealTalk Avatar — circle only (shape rule: Circle is for people only).
	 * Sizes from the PDF: 80, 56, 40, 32. Falls back to a wash circle when there's no image.
	 * initials (canvas N7's host, "DG"): Ink 600 letters on Paper, a third of the edge.
	 */
	let { src = '', alt = '', size = 40, initials = '' } = $props();
</script>

<span class="rt-avatar" style:width="{size}px" style:height="{size}px">
	{#if src}
		<img {src} {alt} width={size} height={size} />
	{:else if initials}
		<span
			class="rt-avatar__initials"
			style:font-size="{Math.round(size / 3)}px"
			role={alt ? 'img' : undefined}
			aria-label={alt || undefined}
			aria-hidden={alt ? undefined : 'true'}>{initials}</span
		>
	{:else}
		<span class="rt-avatar__fallback" aria-hidden={alt ? undefined : 'true'}></span>
	{/if}
</span>

<style>
	.rt-avatar {
		display: inline-block;
		border-radius: 50%;
		overflow: hidden;
		background: var(--rt-wash);
		flex-shrink: 0;
	}

	.rt-avatar img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-avatar__initials {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 600;
		letter-spacing: 0;
	}

	.rt-avatar__fallback {
		display: block;
		width: 100%;
		height: 100%;
		background: var(--rt-line);
	}
</style>
