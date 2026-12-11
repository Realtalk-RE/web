<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import LearnPath from '#lib/learn/lesson/LearnPath.svelte';
	import { subjectFor } from '#lib/learn/library.js';

	let { data } = $props();

	const subject = $derived(subjectFor(data.subjectId));
</script>

<Seo title={subject.name} description={subject.intro} />

<PageSheet title={subject.name} intro={subject.intro}>
	<div class="learn">
		<Button variant="link" size="compact" href="/learn">← All subjects</Button>

		{#if subject.disclaimer}<p class="learn__disclaimer">{subject.disclaimer}</p>{/if}

		<section aria-label="Lessons">
			<SectionHead title="Your path" level={2} size="title" />
			<LearnPath
				subjectId={subject.id}
				topics={subject.topics}
				readHref={(t) => `/learn/${subject.id}/${t.id}`}
			/>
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
	.learn__disclaimer {
		margin: 0;
		max-width: 44rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
