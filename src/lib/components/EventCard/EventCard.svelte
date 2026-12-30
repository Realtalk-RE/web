<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import AvatarGroup from '../Avatar/AvatarGroup.svelte';
	import Chip from '../Chip/Chip.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';

	let {
		title = '',
		time = '',
		host = '',
		hostAvatar = '',
		hostSeed = '',
		place = '',
		status = '',
		people = [],
		attendance = '',
		image = '',
		icon = 'calendar',
		href = undefined,
		compact = false,
		loading = false,
		onclick
	} = $props();

	let failedImage = $state('');
	const photo = $derived(image && image !== failedImage ? image : '');
</script>

<article class="rt-event" class:rt-event--compact={compact}>
	<div class="rt-event__words">
		<p class="rt-event__time">
			{#if loading}<Skeleton width="4rem" />{:else}{time}{/if}
		</p>
		<h3 class="rt-event__title">
			{#if loading}<Skeleton width="80%" />{:else}<a {href} {onclick}>{title}</a>{/if}
		</h3>
		{#if !compact}
			<p class="rt-event__line">
				{#if loading}
					<Skeleton width="6rem" />
				{:else}
					<Avatar src={hostAvatar} seed={hostSeed} alt="" size={16} />
					<span>By {host}</span>
				{/if}
			</p>
		{/if}
		<p class="rt-event__line rt-event__place">
			{#if loading}
				<Skeleton width="8rem" />
			{:else}
				<Icon name="pin" size={16} />
				<span>{place}</span>
			{/if}
		</p>
		{#if loading && !compact}
			<div class="rt-event__foot"><Skeleton width="5rem" /></div>
		{:else if status || attendance}
			<div class="rt-event__foot">
				{#if status}<Chip label={status} />{/if}
				{#if people.length && !compact}<AvatarGroup {people} max={4} size={24} />{/if}
				{#if attendance}<span>{attendance}</span>{/if}
			</div>
		{/if}
	</div>
	{#if !compact}
		<div class="rt-event__photo">
			{#if loading}
				<Skeleton kind="block" height="100%" />
			{:else if photo}
				<img src={photo} alt="" loading="lazy" onerror={() => (failedImage = image)} />
			{:else}
				<Icon name={icon} size={28} />
			{/if}
		</div>
	{/if}
</article>

<style>
	.rt-event {
		--rt-event-pad: var(--rt-space-4);
		position: relative;
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-event-pad);
		border-radius: var(--rt-radius-well);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		transition: box-shadow var(--rt-motion) ease-out;
	}
	@media (hover: hover) {
		.rt-event:has(a):hover {
			box-shadow:
				inset 0 0 0 1px var(--rt-line),
				var(--rt-shadow-raise);
		}
	}
	.rt-event:has(a:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-event__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
	}
	.rt-event__time,
	.rt-event__title,
	.rt-event__line {
		margin: 0;
	}
	.rt-event__title {
		margin-bottom: var(--rt-space-1);
		color: var(--rt-ink);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-event__title a {
		color: inherit;
		text-decoration: none;
		outline: none;
	}
	.rt-event__title a::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--rt-radius-well);
	}
	.rt-event__line {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 1.5rem;
	}
	.rt-event__line :global(svg),
	.rt-event__line :global(.rt-avatar) {
		flex: none;
	}
	.rt-event__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 1.75rem;
		margin-top: var(--rt-space-1);
	}

	.rt-event__photo {
		flex: none;
		display: grid;
		place-items: center;
		width: 7rem;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: calc(var(--rt-radius-well) - var(--rt-space-2));
		background: var(--rt-wash);
	}
	.rt-event__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-event--compact {
		align-items: center;
		padding: var(--rt-space-3) var(--rt-space-4);
	}
	.rt-event--compact .rt-event__words {
		display: grid;
		grid-template-columns: 5rem minmax(0, 2fr) minmax(0, 1fr) minmax(0, 11rem);
		align-items: center;
		gap: 0 var(--rt-space-3);
	}
	.rt-event--compact .rt-event__title {
		margin: 0;
	}
	.rt-event--compact .rt-event__foot {
		justify-content: flex-end;
		margin: 0;
	}

	@media (max-width: 767px) {
		.rt-event {
			--rt-event-pad: var(--rt-space-3);
		}
		.rt-event__photo {
			width: 5.5rem;
		}
		.rt-event--compact .rt-event__words {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.rt-event--compact .rt-event__title {
			grid-column: 1 / -1;
		}
		.rt-event--compact .rt-event__time {
			grid-column: 1 / -1;
		}
	}
</style>
