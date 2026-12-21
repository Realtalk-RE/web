<script>
	import { onMount } from 'svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import LearnLibrary from '#lib/learn/LearnLibrary.svelte';
	import LearnPathView from '#lib/learn/LearnPathView.svelte';
	import { readJourney } from '#lib/member.js';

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
		else view = readJourney().experience ? 'path' : 'library';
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

{#if view === 'path'}
	<LearnPathView {switcher} />
{:else if view === 'library'}
	<LearnLibrary {switcher} />
{/if}
