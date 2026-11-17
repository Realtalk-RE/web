<script>
	/**
	 * Live rooms, docked — not a section. Composes the design system's Spaces components:
	 *
	 * wide (≥1200px): a right-hand sidebar beside every page, like Twitter Spaces on desktop.
	 *   Idle it lists the rooms (SpacesRoomCard); join one and the room (SpacesRoom) fills the
	 *   sidebar. Minimize drops it to a SpacesNowPlaying pill over the list.
	 * narrow: nothing until you tap the live pill in the top banner — then the room comes up as
	 *   a bottom sheet. Minimize leaves a SpacesNowPlaying pill above the tab bar.
	 *
	 * `layout` picks which half to render, so the app shell can place the sidebar in its grid
	 * and the sheet over everything.
	 */
	import SpacesRoom from '#lib/components/SpacesRoom/SpacesRoom.svelte';
	import SpacesRoomCard from '#lib/components/SpacesRoom/SpacesRoomCard.svelte';
	import SpacesNowPlaying from '#lib/components/SpacesRoom/SpacesNowPlaying.svelte';
	import SpacesClipSheet from '#lib/components/SpacesRoom/SpacesClipSheet.svelte';
	import { listRooms } from '#lib/spaces/data.js';
	import { dock, openRoom, minimizeRoom, leaveRoom } from '#lib/spaces/dock.svelte.js';

	let { layout = 'sidebar' } = $props(); // 'sidebar' | 'sheet'

	let rooms = $state([]);
	$effect(() => {
		listRooms().then((loaded) => (rooms = loaded));
	});

	const room = $derived(rooms.find((r) => r.id === dock.roomId) ?? null);
	const hostName = $derived(room?.hosts?.[0]?.alt ?? '');
	const initials = $derived(
		hostName
			.split(' ')
			.map((w) => w[0])
			.join('')
			.slice(0, 2)
	);
	const who = $derived(
		room
			? room.listenerCount > 1
				? `${hostName} + ${(room.listenerCount - 1).toLocaleString('en-US')} others`
				: hostName
			: ''
	);

	let panel = $state('people');
	let requested = $state(false);
	let messages = $state([]);
	let sent = 0;

	// A new room starts fresh: people panel, no request, empty chat.
	let lastRoom = null;
	$effect(() => {
		if (dock.roomId !== lastRoom) {
			lastRoom = dock.roomId;
			panel = 'people';
			requested = false;
			messages = [];
		}
	});

	function send(text) {
		sent += 1;
		messages = [
			...messages,
			{ id: `mine-${sent}`, handle: 'you', time: 'now', src: '', text }
		].slice(-20);
	}

	// Clip (canvas N7 "Create clip"): the room dims behind a sheet holding the last 30 seconds
	// as the share card. There's no audio recording yet (lib/spaces/data.js), so the card names
	// who was speaking rather than quoting them, and Post clip drops it into the room's chat.
	let clipping = $state(false);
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

	let shared = $state('');
	async function share() {
		const url = `${location.origin}/spaces/${room.id}`;
		try {
			await navigator.clipboard.writeText(url);
			shared = 'Link copied';
		} catch {
			shared = url;
		}
		setTimeout(() => (shared = ''), 3000);
	}
	$effect(() => {
		void dock.roomId;
		clipping = false;
	});
</script>

<svelte:window
	onkeydown={(e) => {
		if (layout === 'sheet' && e.key === 'Escape' && dock.expanded) minimizeRoom();
	}}
/>

{#snippet theRoom()}
	<div class="live-dock__stage">
		<div class="live-dock__behind" class:live-dock__behind--dim={clipping} inert={clipping}>
			<SpacesRoom
				variant="mobile"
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
				onminimize={minimizeRoom}
				onleave={leaveRoom}
				onsend={send}
				onclip={() => (clipping = true)}
				onshare={share}
			/>
		</div>
		{#if clipping}
			<div class="live-dock__clip">
				<SpacesClipSheet {clip} oncancel={() => (clipping = false)} onpost={postClip} />
			</div>
		{/if}
		{#if shared}<p class="live-dock__toast" role="status">{shared}</p>{/if}
	</div>
{/snippet}

{#snippet nowPlaying()}
	<SpacesNowPlaying
		{initials}
		{who}
		title={room.title}
		href="/spaces/{room.id}"
		onopen={() => openRoom(room.id)}
		onleave={leaveRoom}
	/>
{/snippet}

{#if layout === 'sidebar'}
	<aside class="live-dock live-dock--sidebar" aria-label="Live rooms">
		{#if room && dock.expanded}
			<div class="live-dock__room">{@render theRoom()}</div>
		{:else}
			<div class="live-dock__list">
				<h2 class="live-dock__head">Live now</h2>
				{#if room}{@render nowPlaying()}{/if}
				{#each rooms as r (r.id)}
					<SpacesRoomCard
						title={r.title}
						hosts={r.hosts}
						live={r.live}
						listenerCount={r.listenerCount}
						scheduledLabel={r.scheduledLabel}
						onclick={() => openRoom(r.id)}
					/>
				{/each}
			</div>
		{/if}
	</aside>
{:else if room}
	{#if dock.expanded}
		<div class="live-dock__scrim" aria-hidden="true" onclick={minimizeRoom}></div>
		<div class="live-dock__sheet" role="dialog" aria-modal="true" aria-label={room.title}>
			{@render theRoom()}
		</div>
	{:else}
		<div class="live-dock__pill">{@render nowPlaying()}</div>
	{/if}
{/if}

<style>
	/* The room and, while clipping, the clip sheet over it (canvas N7: the room dims to 35%
	   behind a sheet that starts 200px down). */
	.live-dock__stage {
		position: relative;
		height: 100%;
	}
	.live-dock__behind {
		height: 100%;
		transition: opacity var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.live-dock__behind--dim {
		opacity: 0.35;
	}
	.live-dock__clip {
		position: absolute;
		inset: 12.5rem 0 0;
		z-index: 2;
	}
	.live-dock__toast {
		position: absolute;
		left: 50%;
		top: 4.5rem;
		transform: translateX(-50%);
		margin: 0;
		padding: 0.5rem 1rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		z-index: 3;
	}

	/* Sidebar — sticks beside the page and fills the window's height. */
	.live-dock--sidebar {
		position: sticky;
		top: 0;
		height: 100vh;
		box-sizing: border-box;
		padding: 1.5rem 1.5rem 1.5rem 0;
		font-family: var(--rt-font-family);
	}
	.live-dock__list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-height: 100%;
		overflow-y: auto;
	}
	.live-dock__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.live-dock__room {
		height: 100%;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-raise);
	}

	/* Sheet — slides up over the page, 32px short of the top so the page still shows. */
	.live-dock__scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: var(--rt-ink);
		opacity: 0.4;
	}
	.live-dock__sheet {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		top: 2rem;
		z-index: 41;
		overflow: hidden;
		padding-bottom: env(safe-area-inset-bottom, 0px);
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		animation: live-dock-up 220ms ease-out;
	}
	@keyframes live-dock-up {
		from {
			transform: translateY(100%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.live-dock__sheet {
			animation: none;
		}
	}

	/* Now playing — floats above the tab bar (N7 "Today with a clip"). */
	.live-dock__pill {
		position: fixed;
		left: 1rem;
		right: 1rem;
		bottom: calc(6.25rem + env(safe-area-inset-bottom, 0px));
		z-index: 11;
	}

	/* Tablet / narrow desktop (no tab bar, no room for the sidebar): the sheet floats as a
	   phone-sized panel at the right, and the pill sits in the bottom-right corner. */
	@media (min-width: 768px) {
		.live-dock__sheet {
			left: auto;
			right: 1.5rem;
			top: 1.5rem;
			bottom: 1.5rem;
			width: 24.375rem;
			border-radius: var(--rt-radius-squircle-40);
		}
		.live-dock__pill {
			left: auto;
			right: 1.5rem;
			bottom: 1.5rem;
			width: 24.375rem;
		}
	}
</style>
