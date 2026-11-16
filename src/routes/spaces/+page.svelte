<script>
	import SpacesRoomCard from '#lib/components/SpacesRoom/SpacesRoomCard.svelte';
	import { listRooms } from '#lib/spaces/data.js';
	import { goto } from '$app/navigation';

	let rooms = $state([]);
	$effect(() => {
		listRooms().then((loaded) => (rooms = loaded));
	});
</script>

<svelte:head><title>Live rooms · RealTalk</title></svelte:head>

<main class="spaces-directory">
	<h1>Spaces</h1>
	<div class="spaces-directory__list">
		{#each rooms as room (room.id)}
			<SpacesRoomCard
				title={room.title}
				hosts={room.hosts}
				live={room.live}
				listenerCount={room.listenerCount}
				scheduledLabel={room.scheduledLabel}
				onclick={() => goto(`/spaces/${room.id}`)}
			/>
		{/each}
	</div>
</main>

<style>
	.spaces-directory {
		max-width: 40rem;
		margin: 0 auto;
		padding: 2rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}
	.spaces-directory h1 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		color: var(--rt-ink);
	}
	.spaces-directory__list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
</style>
