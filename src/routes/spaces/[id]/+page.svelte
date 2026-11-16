<script>
	/**
	 * One live room as its own page (canvas N7 "Live rooms · speakers, chat, clips"): the room,
	 * its chat, and Clip — the room dims behind the "Clip the last 30 seconds" sheet. There's no
	 * audio recording yet (lib/spaces/data.js), so the clip card names who was speaking rather
	 * than quoting them, and Post clip drops it into the room's chat. Share copies the link.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { getRoom } from '#lib/spaces/data.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import SpacesRoom from '#lib/components/SpacesRoom/SpacesRoom.svelte';
	import SpacesClipSheet from '#lib/components/SpacesRoom/SpacesClipSheet.svelte';

	const viewport = viewportVariant();
	let room = $state(null);
	let requested = $state(false);
	let panel = $state('people');
	let messages = $state([]);
	let clipping = $state(false);
	let notice = $state('');
	let sent = 0;

	$effect(() => {
		getRoom(page.params.id).then((loaded) => (room = loaded));
	});

	function send(text) {
		sent += 1;
		messages = [
			...messages,
			{ id: `mine-${sent}`, handle: 'you', time: 'now', src: '', text }
		].slice(-20);
	}

	const clip = $derived.by(() => {
		if (!room) return {};
		const speaker = room.speakers.find((s) => s.speaking) ?? room.speakers[0];
		return {
			speaker: speaker?.name ?? '',
			speakerSrc: speaker?.src ?? '',
			length: '0:30',
			quote: 'The last 30 seconds of the room, as you heard it.',
			room: room.title,
			onaction: () => (clipping = false)
		};
	});

	function postClip() {
		send(`Clipped 30 seconds of @${clip.speaker}`);
		clipping = false;
		panel = 'chat';
	}

	async function share() {
		try {
			await navigator.clipboard.writeText(page.url.href);
			notice = 'Link copied';
		} catch {
			notice = page.url.href;
		}
		setTimeout(() => (notice = ''), 3000);
	}
</script>

<svelte:head><title>{room?.title ?? 'Live room'} · RealTalk</title></svelte:head>

<main class="room-page">
	{#if room}
		<div class="room-page__stage">
			<div class="room-page__room" class:room-page__room--dim={clipping} inert={clipping}>
				<SpacesRoom
					variant={viewport.variant}
					title={room.title}
					live={room.live}
					listenerCount={room.listenerCount}
					speakers={room.speakers}
					listeners={room.listeners}
					bind:panel
					{messages}
					{requested}
					canRequestToSpeak={room.live}
					onrequesttospeak={() => (requested = true)}
					onleave={() => goto('/spaces')}
					onsend={send}
					onclip={() => (clipping = true)}
					onshare={share}
				/>
			</div>
			{#if clipping}
				<div class="room-page__clip">
					<SpacesClipSheet {clip} oncancel={() => (clipping = false)} onpost={postClip} />
				</div>
			{/if}
		</div>
		{#if notice}<p class="room-page__meta" role="status">{notice}</p>{/if}
	{:else}
		<Skeleton kind="card" height="16rem" label="Loading the room" />
	{/if}
</main>

<style>
	.room-page {
		max-width: 48rem;
		margin: 0 auto;
		padding: 2rem 1rem;
		font-family: var(--rt-font-family);
	}
	/* Phones: the room is the whole screen (canvas N7), edge to edge — its controls row needs
	   every pixel of a 375px screen. */
	@media (max-width: 767px) {
		.room-page {
			padding: 0;
		}
	}
	.room-page__stage {
		position: relative;
		min-height: 40rem;
	}
	.room-page__room {
		transition: opacity var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.room-page__room--dim {
		opacity: 0.35;
	}
	/* Canvas N7: the sheet starts 200px down over the dimmed room. */
	.room-page__clip {
		position: absolute;
		inset: 12.5rem 0 0;
		z-index: 2;
	}
	.room-page__meta {
		margin: 1rem 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
