<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { GUIDES, guideHref } from '#lib/guides.js';
</script>

<Seo
	title="Free guides"
	description="Free real estate guides from David Greene: house hacking, BRRRR, deal analysis, loans and more."
/>

<PageSheet
	title="Free guides"
	intro="Free PDFs from David Greene’s books and shows. Download any of them, no strings."
>
	<ul class="guides">
		{#each GUIDES as guide (guide.id)}
			<li>
				<Card>
					<div class="guide">
						<span class="guide__icon"><Icon name="book" size={24} /></span>
						<h2 class="guide__title">{guide.title}</h2>
						<p class="guide__note">{guide.note}</p>
						<p class="guide__meta">{guide.pages} pages · PDF</p>
						{#if guideHref(guide)}
							<Button variant="primary" size="compact" href={guideHref(guide)} download>
								Download the free PDF
							</Button>
						{:else}
							<Tag label="Coming soon" />
						{/if}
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
		padding: 1.5rem 2rem 2rem;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: 1rem;
	}
	@media (max-width: 767px) {
		.guides {
			padding: 1.25rem 1rem 2rem;
		}
	}
	.guide {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.guide__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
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
