<script>
	import { onMount } from 'svelte';
	import VideoEmbed from '#lib/components/VideoPlayer/VideoEmbed.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import LiveIndicator from '#lib/components/LiveIndicator/LiveIndicator.svelte';
	import { videoIdFromLink } from '#lib/podcasts/youtube.js';
	import { pause } from '#lib/brief/player.svelte.js';
	import { goto } from '$app/navigation';

	const POLL_MS = 30_000;
	const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

	let status = $state(null);
	let checked = $state(false);

	const videoId = $derived(status?.live ? videoIdFromLink(status.url ?? '') : '');
	const viewers = $derived(status?.viewers ? `${compact.format(status.viewers)} watching` : '');

	async function check() {
		try {
			const res = await fetch('/api/v1/live');
			status = res.ok ? await res.json() : null;
		} catch {
			status = null;
		}
		checked = true;
	}

	onMount(() => {
		pause();
		check();
		const timer = setInterval(check, POLL_MS);
		return () => clearInterval(timer);
	});
</script>

<svelte:head><title>RealTalk · Live</title></svelte:head>

<main class="live">
	{#if videoId}
		<div class="live__stage">
			<VideoEmbed {videoId} title={status.title} />
		</div>
		<div class="live__meta">
			<LiveIndicator note={viewers} />
			<h1 class="live__title">{status.title}</h1>
			<p class="live__channel">{status.channel || 'RealTalk'}</p>
		</div>
	{:else if checked}
		<EmptyState
			icon="video"
			title="We’re not live right now"
			note="Watch our latest videos while you wait."
		>
			{#snippet action()}<Button onclick={() => goto('/')}>Watch latest videos</Button>{/snippet}
		</EmptyState>
	{/if}
</main>

<style>
	.live {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		box-sizing: border-box;
		min-height: 60dvh;
		padding: var(--rt-space-5) var(--rt-gutter) var(--rt-space-7);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.live__stage {
		width: 100%;
	}
	.live__meta {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.live__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.live__channel {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	@media (min-width: 768px) {
		.live {
			padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
		}
	}
	.live :global(.rt-live-indicator__pill) {
		display: inline-flex;
		align-items: center;
	}
</style>
