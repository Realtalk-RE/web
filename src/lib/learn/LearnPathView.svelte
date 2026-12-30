<script>
	let { switcher } = $props();
	import { onMount } from 'svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CourseRow from '#lib/components/CourseRow/CourseRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import LearnPath from '#lib/learn/lesson/LearnPath.svelte';
	import LessonDock from '#lib/learn/lesson/LessonDock.svelte';
	import PathFrame from '#lib/learn/lesson/PathFrame.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import {
		hydrateProgress,
		isDone,
		lessonKey,
		lessonShare
	} from '#lib/learn/lesson/progress.svelte.js';
	import { MAX_LESSONS, PATH_QUERY, buildPath } from '#lib/learn/path.js';
	import { SUBJECTS } from '#lib/learn/subjects.js';
	import { readJourney } from '#lib/member.js';

	const ANSWERS_HREF = '/welcome?next=/learn';

	let path = $state.raw(null);
	let climb = $state();
	let landed = false;

	$effect(() => {
		if (!path || !climb || landed) return;
		landed = true;
		requestAnimationFrame(() =>
			climb.querySelector('.node--next')?.scrollIntoView({ block: 'center', behavior: 'instant' })
		);
	});

	const lessons = $derived(path?.units.flatMap((unit) => unit.lessons) ?? []);
	const done = $derived(lessons.filter((lesson) => isDone(lesson.subjectId, lesson.id)).length);
	const next = $derived(lessons.find((lesson) => !isDone(lesson.subjectId, lesson.id)));
	const nextKey = $derived(next ? lessonKey(next.subjectId, next.id) : '');

	onMount(() => {
		hydrateProgress();
		path = buildPath(readJourney());
	});

	function shareOf({ id, topics }) {
		if (!topics.length) return null;
		return topics.reduce((sum, topic) => sum + lessonShare(id, topic.id), 0) / topics.length;
	}

	function actionFor(share) {
		if (share === null) return 'Open';
		if (share === 0) return 'Start';
		return share >= 1 ? 'Review' : 'Continue';
	}
</script>

<Seo
	title="Learn"
	description="Your real estate learning path: short interactive lessons picked from your goals, your experience and what you want to invest in."
/>

{#snippet unitHead(number, title, reason)}
	<header class="unit__head">
		<p class="unit__number">Unit {number}</p>
		<SectionHead {title} level={2} />
		<p class="unit__reason">{reason}</p>
	</header>
{/snippet}

<PathFrame
	back={switcher}
	name="Your learning path"
	intro={path?.headline}
	introLines={2}
	icon="graduation-cap"
	{done}
	total={lessons.length}
	loading={!path}
>
	{#snippet action()}
		{#if path?.personal}
			<Button variant="outline" size="small" href={ANSWERS_HREF}>Change my answers</Button>
		{:else if path}
			<Button variant="secondary" size="small" href={ANSWERS_HREF}>Make it mine</Button>
		{/if}
	{/snippet}

	{#if path}
		<div class="climb" bind:this={climb}>
			{#each path.units as unit, i (unit.id)}
				<section class="unit" aria-label={unit.title}>
					{@render unitHead(i + 1, unit.title, unit.reason)}
					<LearnPath
						topics={unit.lessons}
						label="{unit.title} lessons"
						current={nextKey}
						query={PATH_QUERY}
						dock={false}
						rise
					/>
				</section>
			{/each}
		</div>
		{#if next}
			<LessonDock
				name={next.name}
				icon={next.icon}
				href="/learn/play/{nextKey}{PATH_QUERY}"
				started={done > 0}
			/>
		{:else}
			<p class="finished" role="status">You finished your path. Pick any subject below.</p>
		{/if}
	{:else}
		<div class="unit" role="status" aria-label="Loading your path" aria-busy="true">
			<header class="unit__head">
				<p class="unit__number">Unit 1</p>
				<div class="unit__title"><Skeleton width="12rem" /></div>
				<div class="unit__reason"><Skeleton width="16rem" /></div>
			</header>
			<LearnPath loading={MAX_LESSONS} dock={false} rise />
		</div>
	{/if}

	{#snippet after()}
		<section class="subjects" aria-label="More subjects">
			<SectionHead title="More subjects" level={2} />
			<ul class="subjects__list">
				{#each SUBJECTS as subject (subject.id)}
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
			</ul>
		</section>
	{/snippet}
</PathFrame>

<style>
	.climb {
		display: flex;
		flex-direction: column-reverse;
		gap: var(--rt-space-7);
	}
	.unit {
		display: flex;
		flex-direction: column-reverse;
		gap: var(--rt-space-3);
	}
	.unit__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.unit__number,
	.unit__title,
	.unit__reason,
	.finished {
		margin: 0;
	}
	.unit__number {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.unit__title,
	.unit__reason {
		min-height: 1lh;
	}
	.unit__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.unit__reason,
	.finished {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.subjects {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding-top: var(--rt-space-7);
	}
	.subjects__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-3);
	}
	.subjects__list :global(.rt-course-row__link) {
		min-width: 0;
	}
	.subjects__list :global(.rt-course-row__name) {
		white-space: normal;
	}
	@media (min-width: 1024px) {
		.subjects__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
