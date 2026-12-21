<script>
	let { rows } = $props();
</script>

<ul class="facts">
	{#each rows as row (row.title)}
		<li class="facts__row">
			<h3 class="facts__title">{row.title}</h3>
			<div class="facts__body">
				<p>{row.text}</p>
				{#if row.more}
					<p class="facts__more">
						{row.more}
						{#if row.link}<a href={row.link.href}>{row.link.label}</a>{/if}
					</p>
				{:else if row.link}
					<p class="facts__more"><a href={row.link.href}>{row.link.label}</a></p>
				{/if}
				{#if row.fine}<p class="facts__fine">{row.fine}</p>{/if}
			</div>
		</li>
	{/each}
</ul>

<style>
	.facts {
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.facts__row {
		display: grid;
		gap: var(--rt-space-1) var(--rt-space-6);
		padding: var(--rt-space-4) 0;
		border-top: 1px solid var(--rt-line);
	}
	.facts__row:last-child {
		border-bottom: 1px solid var(--rt-line);
	}
	.facts__title,
	.facts__body p {
		margin: 0;
	}
	.facts__title {
		font-size: inherit;
		line-height: inherit;
		font-weight: var(--rt-weight-semibold);
	}
	.facts__body {
		display: grid;
		gap: var(--rt-space-1);
		max-width: var(--rt-width-read);
	}
	.facts__more {
		color: var(--rt-ink-2);
	}
	.facts__more a {
		color: var(--rt-blue-text);
	}
	.facts__body .facts__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (min-width: 768px) {
		.facts__row {
			grid-template-columns: 16rem minmax(0, 1fr);
		}
	}
</style>
