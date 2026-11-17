<script>
	/**
	 * RealTalk SpacesNowPlaying — canvas artboard N7 "Today with a clip". The room you're in,
	 * kept as a 56px Paper pill on Lift above the tab bar: the host ringed in cta, who's on
	 * stage in Blue Text with the wave, the room's title, and a button to leave.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import SpacesWave from './SpacesWave.svelte';

	let {
		title = '',
		who = '', // e.g. "David Greene + 1,283 others"
		src = '',
		initials = '',
		href = '#',
		onopen, // optional, mirrors Swift/Kotlin onOpen: open the room in place instead of following href
		onleave
	} = $props();
</script>

<div class="rt-now-playing" role="region" aria-label="Now playing">
	<a
		class="rt-now-playing__room"
		{href}
		onclick={onopen
			? (e) => {
					if (e.metaKey || e.ctrlKey || e.shiftKey) return;
					e.preventDefault();
					onopen();
				}
			: undefined}
	>
		<span class="rt-now-playing__face"><Avatar {src} {initials} seed={who} alt="" size={40} /></span>
		<span class="rt-now-playing__words">
			<span class="rt-now-playing__who"><SpacesWave size={14} />{who}</span>
			<span class="rt-now-playing__title">{title}</span>
		</span>
	</a>
	<Button variant="ghost" size="small" shape="circle" aria-label="Leave room" onclick={onleave}>
		<Icon name="x" size={18} />
	</Button>
</div>

<style>
	.rt-now-playing {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		height: 3.5rem;
		padding: 0 0.5rem 0 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}

	.rt-now-playing__room {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		color: inherit;
		text-decoration: none;
		border-radius: var(--rt-radius-pill);
	}
	.rt-now-playing__room:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-now-playing__face {
		display: flex;
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--rt-cta);
	}

	.rt-now-playing__words {
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.rt-now-playing__who {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.rt-now-playing__title {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
</style>
