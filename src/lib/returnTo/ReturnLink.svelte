<script>
	import { onMount } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { follow, returnFor } from './trail.js';

	const STORE = 'rt_return_trail';

	let trail = $state.raw([]);
	let title = '';
	const back = $derived(returnFor(trail, page.url.pathname));

	onMount(() => {
		try {
			const kept = JSON.parse(sessionStorage.getItem(STORE) ?? '[]');
			if (Array.isArray(kept)) trail = kept;
		} catch {
			trail = [];
		}
	});

	beforeNavigate(() => {
		title = document.title;
	});

	afterNavigate(({ from, to, type }) => {
		if (type === 'enter') return;
		trail = follow(trail, { from: from?.url, to: to?.url, title, type });
		try {
			sessionStorage.setItem(STORE, JSON.stringify(trail));
		} catch {
			return;
		}
	});
</script>

{#if back}
	<nav class="return-link" aria-label="Return">
		<Button variant="tint" size="small" href={back.href}
			><Icon name="arrow-left" size={16} /> Return to {back.label}</Button
		>
	</nav>
{/if}

<style>
	.return-link {
		display: flex;
		padding: var(--rt-space-3) var(--rt-gutter) 0;
	}
	@media print {
		.return-link {
			display: none;
		}
	}
</style>
