<script>
	let { sources } = $props();
</script>

<section class="sources" id="where-from" aria-labelledby="where-from-title">
	<h2 id="where-from-title">Where these numbers come from</h2>
	<ul>
		{#each sources as source (source.what)}
			<li>
				<b>{source.what}</b>
				{#if source.href}
					<a href={source.href} target="_blank" rel="noopener">{source.from}</a>
				{:else}
					<span>{source.from}</span>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.sources {
		max-width: var(--rt-width-read);
		margin: var(--rt-space-5) auto 0;
		scroll-margin-top: 5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.sources h2 {
		margin: 0 0 var(--rt-space-3);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.sources ul {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.sources b {
		display: block;
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.sources a {
		color: inherit;
	}
	.sources a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
