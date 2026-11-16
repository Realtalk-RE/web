<script>
	/**
	 * RealTalk QuoteCard — canvas N3b, a reply quoting the story it sits under. A Squircle 24
	 * box with a Line edge: "Quoting the article" in Meta Ink 2 over the quoted line in Body.
	 */
	let { label = 'Quoting the article', quote = '' } = $props();
</script>

<figure class="rt-quote-card">
	<figcaption>{label}</figcaption>
	<blockquote>“{quote}”</blockquote>
</figure>

<style>
	.rt-quote-card {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		margin: 0;
		padding: 0.875rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	figcaption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	blockquote {
		margin: 0;
	}
</style>
