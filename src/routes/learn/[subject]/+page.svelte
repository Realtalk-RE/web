<script>
	import { groupOf } from '#lib/learn/subjects.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { subjectFor } from '#lib/learn/library.js';

	let { data } = $props();

	const subject = $derived(subjectFor(data.subjectId));

	const backTab = $derived(groupOf(data.subjectId));
</script>

<Seo title={subject.name} description={subject.intro} />

<PageSheet title={subject.name} intro={subject.intro}>
	<div class="learn">
		<Button variant="link" size="compact" href="/learn?tab={backTab.id}">← {backTab.label}</Button>

		{#if subject.disclaimer}<p class="learn__disclaimer">{subject.disclaimer}</p>{/if}

		<section aria-label="Topics">
			<SectionHead title="Topics" level={2} size="title" />
			<ul class="learn__topics">
				{#each subject.topics as t (t.id)}
					<li>
						<CategoryTile
							icon={t.icon}
							label={t.name}
							count={t.note}
							href="/learn/{subject.id}/{t.id}"
						/>
					</li>
				{/each}
			</ul>
		</section>
	</div>
</PageSheet>

<style>
	.learn {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-6);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.learn section {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.learn__topics {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
		gap: var(--rt-space-4);
	}
	.learn__topics :global(.rt-category-tile) {
		height: 100%;
	}
	.learn__disclaimer {
		margin: 0;
		max-width: 44rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
