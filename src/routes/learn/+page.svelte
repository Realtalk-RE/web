<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CourseGroup from '#lib/components/CourseGroup/CourseGroup.svelte';
	import CourseRow from '#lib/components/CourseRow/CourseRow.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import { hydrateProgress, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { PATHS } from '#lib/learn/subjects.js';

	let ready = $state(false);

	onMount(() => {
		hydrateProgress();
		ready = true;
	});

	function shareOf(subject) {
		if (!subject.topics.length) return null;
		if (!ready) return 0;
		const total = subject.topics.reduce((sum, t) => sum + lessonShare(subject.id, t.id), 0);
		return total / subject.topics.length;
	}

	function actionFor(share) {
		if (share === null || share === 0) return 'Start';
		return share >= 1 ? 'Review' : 'Continue';
	}
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: David Greene’s books, investing strategies, financing, negotiating, how houses are built and where to invest."
/>

<PageSheet
	title="Learn"
	intro="Pick a path: David’s books, investing strategies, financing, negotiating, how houses are built, or where to invest."
>
	{#snippet action()}
		<Button href="/learn/training" variant="secondary" size="small">Start training</Button>
	{/snippet}

	<div class="paths">
		{#each PATHS as path (path.id)}
			<CourseGroup title={path.name} note={path.note}>
				{#snippet mark()}<LessonArt icon={path.icon} size={64} still />{/snippet}
				{#each path.subjects as subject (subject.id)}
					{@const share = shareOf(subject)}
					<CourseRow
						name={subject.name}
						detail={subject.note}
						href={subject.href}
						progress={share}
						action={actionFor(share)}
					>
						{#snippet mark()}<LessonArt icon={subject.icon} size={48} still />{/snippet}
					</CourseRow>
				{/each}
			</CourseGroup>
		{/each}
	</div>
</PageSheet>

<style>
	.paths {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
		height: fit-content;
	}
	@media (min-width: 1024px) {
		.paths {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
