<script>
	import { onMount, tick } from 'svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import LearnLibrary from '#lib/learn/LearnLibrary.svelte';
	import LearnPathView from '#lib/learn/LearnPathView.svelte';
	import { VIEWS, keepView, readView } from '#lib/learn/view.js';

	let view = $state('');

	onMount(() => {
		view = readView();
	});

	async function choose(next) {
		if (next === view) return;
		view = next;
		keepView(next);
		await tick();
		if (next === 'library') window.scrollTo({ top: 0, behavior: 'instant' });
	}
</script>

{#snippet switcher()}
	<SegmentedControl options={VIEWS} active={view} onchange={choose} label="How to learn" fit />
{/snippet}

<div class="learn">
	<div class="learn__bar">
		<SegmentedControl
			options={VIEWS}
			active={view}
			onchange={choose}
			label="How to learn"
			tone="underline"
		/>
	</div>
	{#if view === 'path'}
		<LearnPathView {switcher} />
	{:else if view === 'library'}
		<LearnLibrary {switcher} />
	{/if}
</div>

<style>
	.learn__bar {
		display: none;
	}
	@media (max-width: 767px) {
		.learn {
			--learn-bar-height: calc(2.5rem + 1px);
		}
		.learn :global(.subject__back),
		.learn :global(.page__toolbar) {
			display: none;
		}
		.learn :global(.subject--back) {
			grid-template-areas: 'path';
		}
		.learn__bar {
			position: sticky;
			top: var(--header-bottom, 0px);
			z-index: calc(var(--rt-z-raised) + 3);
			display: block;
			border-bottom: 1px solid var(--rt-line);
			background: var(--rt-screen);
		}
	}
</style>
