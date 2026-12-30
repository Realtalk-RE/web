<script>
	let { switcher } = $props();
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import CourseGroup from '#lib/components/CourseGroup/CourseGroup.svelte';
	import CourseRow from '#lib/components/CourseRow/CourseRow.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import { hydrateProgress, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { buildPath } from '#lib/learn/path.js';
	import { PATHS } from '#lib/learn/subjects.js';
	import { readJourney } from '#lib/member.js';

	const path = buildPath(readJourney());
	const pitch = path.personal
		? {
				title: path.headline,
				note: 'Goals changed? Update your path.',
				action: 'Change my answers'
			}
		: {
				title: 'Not sure where to start?',
				note: 'Answer a few questions and get your own path.',
				action: 'Personalize for me'
			};

	let ready = $state(false);
	let shown = $state(PATHS[0].id);

	function show(event, id) {
		event.preventDefault();
		shown = id;
	}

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

	onMount(() => {
		hydrateProgress();
		ready = true;
	});
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: where to start, construction, markets, strategies, deal analysis, the fundamentals and the services that support your rentals."
/>

<div class="library">
	<PageSheet
		title="Learn"
		toolbar={switcher}
		intro="Pick a path: David’s books, investing strategies, financing, negotiating, how houses are built, or where to invest."
	>
		<Surface as="aside" tone="well" aria-label="Your learning path">
			<div class="pitch">
				<div class="pitch__words">
					<b>{pitch.title}</b>
					<span>{pitch.note}</span>
				</div>
				<Button
					variant={path.personal ? 'outline' : 'secondary'}
					size="small"
					href="/welcome?for=learn">{pitch.action}</Button
				>
			</div>
		</Surface>

		<nav class="tiles" aria-label="Library sections">
			{#each PATHS as path (path.id)}
				<a
					class="tile"
					href="#{path.id}"
					aria-current={path.id === shown ? 'true' : undefined}
					onclick={(event) => show(event, path.id)}
				>
					<span class="tile__art"><LessonArt icon={path.icon} size={40} still /></span>
					<span class="tile__label">{path.short}</span>
				</a>
			{/each}
		</nav>

		<div class="paths">
			{#each PATHS as path (path.id)}
				<div class="group" class:group--off={path.id !== shown}>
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
				</div>
			{/each}
		</div>
	</PageSheet>
</div>

<style>
	.pitch {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.pitch__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 12rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.pitch__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.paths {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
		height: fit-content;
	}
	.paths :global(.rt-course-row__link) {
		min-width: 0;
	}
	.paths :global(.rt-course-row__name) {
		white-space: normal;
	}
	@media (min-width: 1024px) {
		.paths {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.tiles {
		display: none;
	}
	.group {
		display: grid;
		min-width: 0;
	}
	@media (max-width: 767px) {
		.library :global(.page__head) {
			padding-block: var(--rt-space-2);
		}
		.library :global(.page__head .rt-section-head),
		.library :global(.page__intro) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.library :global(.page__body) {
			gap: 0;
			padding-top: var(--rt-space-2);
		}
		.pitch > :global(.rt-button) {
			flex: 1 0 auto;
		}
		.tiles {
			margin-top: var(--rt-space-4);
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: var(--rt-space-3);
		}
		.tile {
			display: flex;
			flex-direction: column;
			gap: var(--rt-space-2);
			color: var(--rt-ink);
			font-size: var(--rt-paragraph-small-size);
			line-height: var(--rt-paragraph-small-line);
			text-align: center;
			text-decoration: none;
		}
		.tile__art {
			display: grid;
			place-items: center;
			height: 3.5rem;
			border: 2px solid var(--rt-line);
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
		}
		.tile__label {
			padding-bottom: var(--rt-space-3);
			border-bottom: var(--rt-space-1) solid transparent;
		}
		.tile[aria-current] .tile__art {
			border-color: var(--rt-blue);
			background: color-mix(in srgb, var(--rt-blue) 10%, var(--rt-paper));
		}
		.tile[aria-current] .tile__label {
			border-color: var(--rt-blue);
		}
		.tile:focus-visible {
			outline: var(--rt-focus-ring);
			outline-offset: var(--rt-focus-offset);
			border-radius: var(--rt-radius-control);
		}
		.group--off {
			display: none;
		}
		.group :global(.rt-surface) {
			border: 0;
			border-radius: 0;
			background: none;
			box-shadow: none;
		}
		.group :global(.rt-course-group) {
			padding: 0;
		}
		.group :global(.rt-course-group__head) {
			flex-direction: row-reverse;
			margin-inline: calc(-1 * var(--rt-gutter));
			padding: var(--rt-space-5) var(--rt-gutter) var(--rt-space-2);
			background: var(--rt-screen-tint);
		}
		.group :global(.rt-course-group__text) {
			flex: 1;
		}
		.group :global(.rt-course-group__note) {
			font-size: var(--rt-paragraph-small-size);
			line-height: var(--rt-paragraph-small-line);
		}
		.group :global(.rt-course-group__rows) {
			gap: var(--rt-space-3);
		}
		.group :global(.rt-course-row) {
			position: relative;
		}
		.group :global(.rt-course-row + .rt-course-row::before) {
			content: '';
			position: absolute;
			left: 50%;
			bottom: 100%;
			width: 2px;
			height: var(--rt-space-3);
			translate: -50% 0;
			background: var(--rt-line);
		}
		.group :global(.rt-course-row__link) {
			gap: var(--rt-space-5);
			min-height: 6.5rem;
			border: 2px solid var(--rt-line);
			border-bottom-width: var(--rt-space-1);
			background: var(--rt-paper);
		}
		.group :global(.rt-course-row__mark) {
			width: 4rem;
			height: 4rem;
		}
		.group :global(.rt-course-row__mark svg) {
			width: 100%;
			height: 100%;
		}
		.group :global(.rt-course-row__text) {
			gap: var(--rt-space-3);
		}
		.group :global(.rt-course-row__name) {
			font-weight: 400;
		}
		.group :global(.rt-course-row__detail),
		.group :global(.rt-course-row__action),
		.group :global(.rt-course-row__bar[aria-valuenow='0']) {
			display: none;
		}
	}
</style>
