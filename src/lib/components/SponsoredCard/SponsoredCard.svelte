<script>
	let { ad = null, onaction } = $props();
</script>

{#if ad}
	<aside aria-label="Sponsored">
		<button type="button" class="rt-sponsored" onclick={onaction}>
			<span class="rt-sponsored__label">Sponsored · {ad.host}</span>
			<span class="rt-sponsored__text">
				<span class="rt-sponsored__headline">{ad.headline}</span>
				{#if ad.body}{ad.body}{/if}
			</span>
		</button>
	</aside>
{/if}

<style>
	.rt-sponsored {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-sponsored__headline {
		font-weight: var(--rt-title-weight);
	}
	.rt-sponsored:hover .rt-sponsored__text {
		text-decoration: underline;
	}
	.rt-sponsored:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
