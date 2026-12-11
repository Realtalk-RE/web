<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import LearnPath from './LearnPath.svelte';
	import LessonArt from './iso/LessonArt.svelte';
	import { hydrateProgress, isDone, progress } from './progress.svelte.js';

	let { subjectId, name, intro, icon, disclaimer = '', topics, readHref, children } = $props();

	let ready = $state(false);

	onMount(() => {
		hydrateProgress();
		ready = true;
	});

	const doneCount = $derived(ready ? topics.filter((t) => isDone(subjectId, t.id)).length : 0);
	const facts = $derived([
		{ icon: 'book', text: `${doneCount} of ${topics.length} lessons` },
		{ icon: 'star', text: `${ready ? progress.xp : 0} XP` },
		{ icon: 'calendar', text: `${ready ? progress.streak : 0} day streak` }
	]);
</script>

<PageSheet title="" ruled={false}>
	<div class="subject">
		<div class="subject__back">
			<Button variant="ghost" size="compact" href="/learn">
				<Icon name="arrow-left" size={18} />
				All subjects
			</Button>
		</div>

		<aside class="subject__card" aria-label="About {name}">
			<LessonArt {icon} size={88} float />
			<h1 class="subject__name">{name}</h1>
			<p class="subject__intro">{intro}</p>
			{#if disclaimer}<p class="subject__note">{disclaimer}</p>{/if}
			<ul class="subject__facts">
				{#each facts as fact (fact.icon)}
					<li><Icon name={fact.icon} size={18} />{fact.text}</li>
				{/each}
			</ul>
		</aside>

		<div class="subject__path">
			<LearnPath {subjectId} {topics} {readHref} />
			{@render children?.()}
		</div>
	</div>
</PageSheet>

<style>
	.subject {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'back' 'card' 'path';
		gap: var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.subject__back {
		grid-area: back;
		display: flex;
	}
	.subject__card {
		grid-area: card;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding: var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.subject__name {
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.subject__intro,
	.subject__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.subject__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.subject__facts {
		list-style: none;
		margin: var(--rt-space-2) 0 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3) var(--rt-space-5);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.subject__facts li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.subject__path {
		grid-area: path;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		min-width: 0;
	}
	@media (min-width: 1024px) {
		.subject {
			grid-template-columns: minmax(18rem, 26rem) minmax(0, 34rem);
			grid-template-areas: 'card back' 'card path';
			grid-template-rows: auto 1fr;
			justify-content: center;
			column-gap: var(--rt-space-8);
		}
		.subject__card {
			position: sticky;
			top: var(--rt-space-6);
			align-self: start;
		}
	}
</style>
