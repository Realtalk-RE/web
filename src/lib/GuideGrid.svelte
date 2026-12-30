<script>
	import Card from '#lib/components/Card/Card.svelte';
	import GuidePaper from '#lib/GuidePaper.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import GuideDownload from '#lib/GuideDownload.svelte';
	import { GUIDES, guideHref } from '#lib/guides.js';
</script>

<ul class="guides">
	{#each GUIDES as guide (guide.id)}
		<li class="guide-card">
			<Card padding="var(--rt-space-4)">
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
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.guide__foot {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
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
