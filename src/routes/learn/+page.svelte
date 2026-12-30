<script>
	import { onMount } from 'svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import LearnLibrary from '#lib/learn/LearnLibrary.svelte';
	import LearnPathView from '#lib/learn/LearnPathView.svelte';

	const VIEW_KEY = 'rt-learn-view';
	const VIEWS = [
		{ id: 'path', label: 'Learning path' },
		{ id: 'library', label: 'Library' }
	];

	let view = $state('');

	onMount(() => {
		let kept = '';
		try {
			kept = localStorage.getItem(VIEW_KEY) ?? '';
		} catch {
			kept = '';
		}
		if (VIEWS.some((v) => v.id === kept)) view = kept;
		else view = 'path';
	});

	function choose(next) {
		view = next;
		try {
			localStorage.setItem(VIEW_KEY, next);
		} catch {
			return;
		}
	}
</script>

{#snippet switcher()}
	<SegmentedControl options={VIEWS} active={view} onchange={choose} label="How to learn" fit />
{/snippet}

<div class="learn">
	{#if view === 'path'}
		<LearnPathView {switcher} />
	{:else if view === 'library'}
		<LearnLibrary {switcher} />
	{/if}
	{#if view}
		<div class="learn__switch">
			<SegmentedControl options={VIEWS} active={view} onchange={choose} label="How to learn" />
		</div>
	{/if}
</div>

<style>
	.learn__switch {
		display: none;
	}
	@media (max-width: 767px) {
		.learn {
			--learn-switch-space: 3.5rem;
		}
		.learn :global(.subject__back),
		.learn :global(.page__toolbar) {
			display: none;
		}
		.learn :global(.subject--back) {
			grid-template-areas: 'path';
		}
		.learn__switch {
			position: sticky;
			bottom: calc(var(--app-bottom-space, 0px) + var(--rt-space-2));
			z-index: calc(var(--rt-z-raised) + 3);
			display: grid;
			margin: 0 var(--rt-gutter) var(--rt-space-4);
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
		}
	}
</style>
