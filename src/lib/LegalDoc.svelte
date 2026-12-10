<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';

	let { title, intro = '', updated, sections } = $props();
</script>

<Seo {title} description={intro} />

<PageSheet {title} {intro}>
	<p class="legal__updated">Last updated {updated}</p>
	{#each sections as section (section.heading)}
		<section class="legal__section">
			<h2 class="legal__head">{section.heading}</h2>
			{#each section.paragraphs as paragraph (paragraph)}
				<p class="legal__text">{paragraph}</p>
			{/each}
			{#if section.items}
				<ul class="legal__list">
					{#each section.items as item (item)}
						<li>{item}</li>
					{/each}
				</ul>
			{/if}
		</section>
	{/each}
</PageSheet>

<style>
	.legal__updated {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.legal__section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.legal__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.legal__text,
	.legal__list {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.legal__list {
		padding-left: var(--rt-space-5);
	}
</style>
