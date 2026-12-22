<script>
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import MediaPanel from '#lib/podcasts/MediaPanel.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import LearnLibrary from '#lib/learn/LearnLibrary.svelte';
	import LearnPathView from '#lib/learn/LearnPathView.svelte';

	const VIEW_KEY = 'rt-learn-view';
	const VIEWS = [
		{ id: 'path', label: 'Path' },
		{ id: 'library', label: 'Library' },
		{ id: 'books', label: 'Books' },
		{ id: 'freebies', label: 'Freebies' }
	];
	const PAGE_VIEWS = {
		books: 'Learn from David Greene’s books, with a free summary of each.',
		freebies: 'Free PDFs from David Greene’s books and shows.'
	};

	const asked = $derived(page.url.searchParams.get('view'));
	let chosen = $state('');
	const view = $derived(PAGE_VIEWS[asked] ? asked : chosen);

	onMount(() => {
		let kept;
		try {
			kept = localStorage.getItem(VIEW_KEY) ?? '';
		} catch {
			kept = '';
		}
		chosen = kept === 'library' ? 'library' : 'path';
	});

	function choose(next) {
		if (PAGE_VIEWS[next]) {
			goto(`/learn?view=${next}`, { replace: true, reset: false });
			return;
		}
		chosen = next;
		if (PAGE_VIEWS[asked]) goto('/learn', { replace: true, reset: false });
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
{:else if view}
	{@const name = VIEWS.find((v) => v.id === view).label}
	<Seo title={name} description={PAGE_VIEWS[view]} />
	<PageSheet title="Learn" toolbar={switcher}>
		<MediaPanel tab={view} />
	</PageSheet>
{/if}
