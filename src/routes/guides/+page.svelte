<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import GuidePaper from '#lib/GuidePaper.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import GuideDownload from '#lib/GuideDownload.svelte';
	import { GUIDES, guideHref } from '#lib/guides.js';
</script>

<Seo
	title="Free guides"
	description="Free real estate guides from David Greene: house hacking, BRRRR, deal analysis, loans and more."
/>

<PageSheet title="Free guides" intro="Free PDFs from David Greene’s books and shows.">
	<ul class="guides">
		{#each GUIDES as guide (guide.id)}
			<li class="guide-card">
				<Card>
					<div class="guide">
						<GuidePaper {guide} />
						<h2 class="guide__title">{guide.title}</h2>
						<p class="guide__note">{guide.note}</p>
						<div class="guide__foot">
							<p class="guide__meta">{guide.pages} pages · PDF</p>
							{#if guideHref(guide)}
								<GuideDownload {guide} />
							{:else}
								<Tag label="Coming soon" />
							{/if}
						</div>
					</div>
				</Card>
			</li>
		{/each}
	</ul>
</PageSheet>

<style>
	.guides {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1rem;
	}
	.guide {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.guide__foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		margin-top: auto;
	}
	.guide__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.guide__note,
	.guide__meta {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.guide__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
