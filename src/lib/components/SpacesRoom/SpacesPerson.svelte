<script>
	/**
	 * RealTalk SpacesPerson — someone in a live room, canvas artboard N7. A circle avatar (the
	 * host without a photo shows initials); while they talk, a 2px Blue ring 3px out and a
	 * cta badge with the wave at the corner. size 60 adds the first name (meta 600) over the
	 * role (Ink 2; Blue Text for "Requested"); size 44 is the face alone, for the chat's stage.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import SpacesWave from './SpacesWave.svelte';

	const roles = { host: 'Host', speaker: 'Speaker', requested: 'Requested', listener: 'Listener' };

	let {
		name = '',
		src = '',
		alt = undefined,
		initials = '',
		role = 'listener', // 'host' | 'speaker' | 'requested' | 'listener'
		speaking = false,
		size = 60 // 60 (the room) | 44 (the chat's stage)
	} = $props();

	const labelled = $derived(size >= 60);
</script>

<div class="rt-spaces-person" class:rt-spaces-person--labelled={labelled}>
	<span class="rt-spaces-person__face" class:rt-spaces-person__face--speaking={speaking}>
		<Avatar {src} {initials} seed={name} alt={labelled ? '' : (alt ?? name)} {size} />
		{#if speaking && labelled}
			<span class="rt-spaces-person__badge"><SpacesWave size={14} /></span>
		{/if}
	</span>
	{#if labelled}
		<span class="rt-spaces-person__words">
			<b>{name}</b>
			<span class:rt-spaces-person__role--requested={role === 'requested'}>{roles[role]}</span>
		</span>
		{#if speaking}<span class="rt-spaces-person__sr">, speaking</span>{/if}
	{/if}
</div>

<style>
	.rt-spaces-person {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.375rem;
		text-align: center;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-spaces-person__face {
		position: relative;
		display: flex;
		border-radius: 50%;
	}
	.rt-spaces-person__face--speaking {
		box-shadow:
			0 0 0 3px var(--rt-screen),
			0 0 0 5px var(--rt-blue);
	}

	.rt-spaces-person__badge {
		position: absolute;
		right: -0.25rem;
		bottom: -0.25rem;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		box-shadow: 0 0 0 2px var(--rt-screen);
	}

	.rt-spaces-person__words {
		display: flex;
		flex-direction: column;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-spaces-person__words b {
		font-weight: 600;
	}
	.rt-spaces-person__words span {
		font-size: 0.75rem;
		color: var(--rt-ink-2);
	}
	.rt-spaces-person__words .rt-spaces-person__role--requested {
		color: var(--rt-blue-text);
	}

	.rt-spaces-person__sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
</style>
